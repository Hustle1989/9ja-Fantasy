import "server-only";
import { z } from "zod";

// Paystack REST API (https://api.paystack.co). Amounts are in kobo.
const BASE = "https://api.paystack.co";

/**
 * The secret key, or null when payments aren't configured. A live key is refused
 * unless PAYSTACK_ALLOW_LIVE=true: real money waits for the gaming licence and
 * Paystack's approval.
 */
export function paystackSecretKey(): string | null {
  const key = process.env.PAYSTACK_SECRET_KEY?.trim();
  if (!key) return null;
  if (key.startsWith("sk_live_") && process.env.PAYSTACK_ALLOW_LIVE !== "true") {
    throw new Error("A live Paystack key is set but PAYSTACK_ALLOW_LIVE is not 'true'. Use a test key (sk_test_…).");
  }
  return key;
}

export function paystackMode(): "off" | "test" | "live" {
  const key = paystackSecretKey();
  return !key ? "off" : key.startsWith("sk_live_") ? "live" : "test";
}

export class PaystackError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = "PaystackError";
  }
}

async function call<T>(path: string, schema: z.ZodType<T>, init?: { method?: string; body?: unknown }): Promise<T> {
  const key = paystackSecretKey();
  if (!key) throw new PaystackError("Paystack is not configured (PAYSTACK_SECRET_KEY is empty)");
  const res = await fetch(`${BASE}${path}`, {
    method: init?.method ?? "GET",
    headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
    body: init?.body ? JSON.stringify(init.body) : undefined,
    signal: AbortSignal.timeout(20_000),
    cache: "no-store",
  });
  const json = (await res.json().catch(() => null)) as { status?: boolean; message?: string; data?: unknown } | null;
  if (!res.ok || !json?.status) {
    throw new PaystackError(`Paystack ${path} failed: ${res.status} ${json?.message ?? ""}`.trim(), res.status);
  }
  return schema.parse(json.data);
}

const initializeData = z.object({
  authorization_url: z.url(),
  access_code: z.string(),
  reference: z.string(),
});

const verifyData = z.object({
  id: z.number(),
  status: z.string(), // "success" | "failed" | "abandoned" | "ongoing" | "pending" | "reversed" | …
  reference: z.string(),
  amount: z.number().int(),
  currency: z.string(),
  paid_at: z.string().nullable().optional(),
  gateway_response: z.string().nullable().optional(),
});

export type PaystackTransaction = z.infer<typeof verifyData>;

export function initializeTransaction(input: {
  email: string;
  amountKobo: number;
  reference: string;
  callbackUrl: string;
  metadata?: Record<string, string>;
}) {
  return call("/transaction/initialize", initializeData, {
    method: "POST",
    body: {
      email: input.email,
      amount: input.amountKobo,
      currency: "NGN",
      reference: input.reference,
      callback_url: input.callbackUrl,
      metadata: input.metadata,
    },
  });
}

export function verifyTransaction(reference: string) {
  return call(`/transaction/verify/${encodeURIComponent(reference)}`, verifyData);
}
