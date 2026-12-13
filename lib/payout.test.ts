import { describe, expect, it } from "vitest";
import { computePayouts, prizePoolKobo, winnerSlots, type Scored } from "./payout";

const FEE = 1_000_00; // ₦1,000
const rulesFor = (n: number) => ({ pool_kobo: n * FEE, payout_bps: 4000, paid_fraction_bps: 3000, max_winners: 10 });
const field = (points: number[]): Scored[] => points.map((p, i) => ({ id: `e${i}`, points: p }));
const total = (rows: { prize_kobo: number }[]) => rows.reduce((s, r) => s + r.prize_kobo, 0);

describe("winnerSlots", () => {
  it.each([
    [0, 0],
    [1, 1],
    [3, 1],
    [4, 1],
    [7, 2],
    [10, 3],
    [33, 9],
    [34, 10],
    [1000, 10],
  ])("%i entrants → %i winners", (n, slots) => {
    expect(winnerSlots(n, 3000, 10)).toBe(slots);
  });
});

describe("computePayouts", () => {
  it("3 entrants: the top score takes 40% of the pool", () => {
    const out = computePayouts(field([50, 70, 60]), rulesFor(3));
    expect(out.map((r) => [r.id, r.rank, r.prize_kobo])).toEqual([
      ["e1", 1, 1_200_00],
      ["e2", 2, 0],
      ["e0", 3, 0],
    ]);
  });

  it("10 entrants: three winners share equally", () => {
    const out = computePayouts(field([90, 80, 70, 60, 50, 40, 30, 20, 10, 5]), rulesFor(10));
    const perSlot = Math.floor(prizePoolKobo(10 * FEE, 4000) / 3);
    expect(out.slice(0, 3).map((r) => r.prize_kobo)).toEqual([perSlot, perSlot, perSlot]);
    expect(out.slice(3).every((r) => r.prize_kobo === 0)).toBe(true);
  });

  it("34 entrants: ten winners", () => {
    const out = computePayouts(field(Array.from({ length: 34 }, (_, i) => 100 - i)), rulesFor(34));
    expect(out.filter((r) => r.prize_kobo > 0)).toHaveLength(10);
  });

  it("1,000 entrants: still ten winners, and never more than the prize pool", () => {
    const out = computePayouts(field(Array.from({ length: 1000 }, (_, i) => i % 97)), rulesFor(1000));
    expect(out.filter((r) => r.prize_kobo > 0).length).toBeGreaterThanOrEqual(10);
    expect(total(out)).toBeLessThanOrEqual(prizePoolKobo(1000 * FEE, 4000));
  });

  it("ties across the cut-off share the slots they occupy", () => {
    // 10 entrants → 3 slots. One clear winner, then three tied for the last two slots.
    const out = computePayouts(field([90, 80, 80, 80, 70, 60, 50, 40, 30, 20]), rulesFor(10));
    const perSlot = Math.floor(prizePoolKobo(10 * FEE, 4000) / 3);
    expect(out[0]).toMatchObject({ rank: 1, prize_kobo: perSlot });
    for (const r of out.slice(1, 4)) expect(r).toMatchObject({ rank: 2, prize_kobo: Math.floor((perSlot * 2) / 3) });
    expect(out[4]).toMatchObject({ rank: 5, prize_kobo: 0 });
  });

  it("everyone tied: the whole field shares the winning slots", () => {
    const out = computePayouts(field(Array(10).fill(42)), rulesFor(10));
    const perSlot = Math.floor(prizePoolKobo(10 * FEE, 4000) / 3);
    expect(new Set(out.map((r) => r.prize_kobo))).toEqual(new Set([Math.floor((perSlot * 3) / 10)]));
    expect(out.every((r) => r.rank === 1)).toBe(true);
  });

  it("rounding never pays out more than the prize pool, and leftovers stay small", () => {
    for (let n = 1; n <= 60; n++) {
      const points = Array.from({ length: n }, (_, i) => (i * 7919) % 13);
      const rules = { ...rulesFor(n), pool_kobo: n * 333_33 };
      const out = computePayouts(field(points), rules);
      const pool = prizePoolKobo(rules.pool_kobo, 4000);
      expect(total(out)).toBeLessThanOrEqual(pool);
      expect(pool - total(out)).toBeLessThan(n + 10);
      expect(out.every((r) => Number.isInteger(r.prize_kobo) && r.prize_kobo >= 0)).toBe(true);
    }
  });

  it("returns nothing for an empty contest and rejects fractional points", () => {
    expect(computePayouts([], rulesFor(0))).toEqual([]);
    expect(() => computePayouts([{ id: "x", points: 1.5 }], rulesFor(1))).toThrow();
  });
});
