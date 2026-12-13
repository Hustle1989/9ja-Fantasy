import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { isValidPaystackSignature } from "./paystack-signature";

const KEY = "sk_test_example_key";
const body = JSON.stringify({ event: "charge.success", data: { reference: "ps_abc", amount: 100000 } });
const sign = (b: string, k = KEY) => createHmac("sha512", k).update(b).digest("hex");

describe("isValidPaystackSignature", () => {
  it("accepts a correct signature", () => {
    expect(isValidPaystackSignature(body, sign(body), KEY)).toBe(true);
  });

  it("rejects a tampered body, a wrong key, or a missing header", () => {
    expect(isValidPaystackSignature(body.replace("100000", "9900000"), sign(body), KEY)).toBe(false);
    expect(isValidPaystackSignature(body, sign(body, "sk_test_other"), KEY)).toBe(false);
    expect(isValidPaystackSignature(body, null, KEY)).toBe(false);
    expect(isValidPaystackSignature(body, "abc", KEY)).toBe(false);
  });

  it("rejects everything when no key is configured", () => {
    expect(isValidPaystackSignature(body, sign(body, ""), "")).toBe(false);
  });
});
