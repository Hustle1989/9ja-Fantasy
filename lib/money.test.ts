import { describe, expect, it } from "vitest";
import { formatNaira, nairaToKobo } from "./money";

describe("nairaToKobo", () => {
  it("converts whole and fractional naira", () => {
    expect(nairaToKobo(500)).toBe(50_000);
    expect(nairaToKobo(0.1 + 0.2)).toBe(30); // floating-point noise is rounded away
  });

  it("rejects non-finite input", () => {
    expect(() => nairaToKobo(Number.NaN)).toThrow();
  });
});

describe("formatNaira", () => {
  it("shows whole naira without decimals", () => {
    expect(formatNaira(1_000_000)).toBe("₦10,000");
  });

  it("shows kobo when present", () => {
    expect(formatNaira(66_667)).toBe("₦666.67");
  });

  it("rejects fractional kobo", () => {
    expect(() => formatNaira(1.5)).toThrow();
  });
});
