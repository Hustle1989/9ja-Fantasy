import { describe, expect, it } from "vitest";
import { ageOn, formatDeadline, timeUntil } from "./format";

describe("format", () => {
  it("shows deadlines in West Africa Time", () => {
    // 11:00 UTC is 12:00 in Lagos.
    expect(formatDeadline(new Date("2026-12-19T11:00:00Z"))).toMatch(/12:00.*WAT$/);
  });

  it("describes time left", () => {
    const now = new Date("2026-12-13T00:00:00Z");
    expect(timeUntil(new Date("2026-12-13T00:30:00Z"), now)).toBe("in 30 minutes");
    expect(timeUntil(new Date("2026-12-14T00:00:00Z"), now)).toBe("in 24 hours");
    expect(timeUntil(new Date("2026-12-19T11:00:00Z"), now)).toBe("in 6 days");
    expect(timeUntil(new Date("2026-12-12T00:00:00Z"), now)).toBe("now");
  });

  it("works out age on the Lagos calendar", () => {
    const now = new Date("2026-12-13T12:00:00Z");
    expect(ageOn("2008-12-13", now)).toBe(18);
    expect(ageOn("2008-12-14", now)).toBe(17);
    expect(ageOn("1990-01-01", now)).toBe(36);
    // 23:30 UTC on 12 Dec is already 13 Dec in Lagos.
    expect(ageOn("2008-12-13", new Date("2026-12-12T23:30:00Z"))).toBe(18);
  });
});
