import * as Sentry from "@sentry/nextjs";
import { confirmPayment } from "@/lib/payments";
import { paystackSecretKey } from "@/lib/paystack";
import { isValidPaystackSignature } from "@/lib/paystack-signature";

// Paystack calls this after a payment. The signature proves the call is from Paystack,
// and confirmPayment() still re-checks the payment with Paystack's API before
// crediting anything, so a forged or replayed webhook can't create money.
export async function POST(request: Request) {
  const key = paystackSecretKey();
  if (!key) return new Response("Payments are not configured", { status: 503 });

  const raw = await request.text();
  if (!isValidPaystackSignature(raw, request.headers.get("x-paystack-signature"), key)) {
    return new Response("Invalid signature", { status: 401 });
  }

  let event: { event?: string; data?: { reference?: unknown } };
  try {
    event = JSON.parse(raw);
  } catch {
    return new Response("Bad JSON", { status: 400 });
  }

  if (event.event === "charge.success" && typeof event.data?.reference === "string") {
    try {
      await confirmPayment(event.data.reference);
    } catch (err) {
      Sentry.captureException(err, { tags: { webhook: "paystack" } });
      return new Response("Retry later", { status: 500 }); // Paystack retries non-200 responses
    }
  }
  return new Response("OK", { status: 200 });
}
