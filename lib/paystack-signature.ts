import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Paystack signs each webhook with an HMAC-SHA512 (hex) of the raw request body,
 * keyed with the account's secret key, in the `x-paystack-signature` header.
 * Always pass the body exactly as received: re-serialised JSON will not match.
 */
export function isValidPaystackSignature(rawBody: string, signature: string | null, secretKey: string): boolean {
  if (!signature || !secretKey) return false;
  const expected = createHmac("sha512", secretKey).update(rawBody, "utf8").digest("hex");
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(signature.trim().toLowerCase(), "utf8");
  return a.length === b.length && timingSafeEqual(a, b);
}
