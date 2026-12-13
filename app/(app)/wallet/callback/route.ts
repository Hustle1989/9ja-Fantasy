import * as Sentry from "@sentry/nextjs";
import { type NextRequest, NextResponse } from "next/server";
import { confirmPayment } from "@/lib/payments";

// Paystack sends the customer back here after checkout (?reference=…). We confirm the
// payment with Paystack's API right away, so the balance is up to date when the wallet
// page loads, without waiting for the webhook.
export async function GET(request: NextRequest) {
  const reference = request.nextUrl.searchParams.get("reference") ?? request.nextUrl.searchParams.get("trxref");
  let outcome = "unknown";
  if (reference && /^[A-Za-z0-9.=-]{1,100}$/.test(reference)) {
    try {
      outcome = await confirmPayment(reference);
    } catch (err) {
      Sentry.captureException(err, { tags: { flow: "paystack-callback" } });
      outcome = "error";
    }
  }
  return NextResponse.redirect(new URL(`/wallet?topup=${outcome}`, request.url), 303);
}
