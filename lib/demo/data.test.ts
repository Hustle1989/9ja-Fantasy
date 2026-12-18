import { describe, expect, it } from "vitest";
import { parseTeamCookie } from "@/lib/preview-types";
import { FALLBACK_CONTEXT, ROOMS, type SampleContext, sampleWorld } from "./data";

const ctx = (over: Partial<SampleContext> = {}): SampleContext => ({ ...FALLBACK_CONTEXT, nextDeadline: "2026-12-19T11:00:00Z", ...over });
const gameweeksIn = (text: string) => [...text.matchAll(/Gameweek (\d+)/g)].map((m) => Number(m[1]));

describe("sample world", () => {
  it("matches the original Gameweek 15 sample while scores are live", () => {
    const w = sampleWorld(ctx());
    expect(w.live).toEqual({ event: 15, name: "Gameweek 15", final: false });
    expect(w.stats.balanceKobo).toBe(19_520_00);
    expect(w.stats.winningsKobo).toBe(78_520_00);
    expect(w.stats.entries).toBe(14);
    expect(w.stats.wins).toBe(3);
    expect(w.stats.winningsTrend).toHaveLength(14);
    expect(w.stats.winningsTrend.at(-1)).toBe(78_520);
  });

  it("settles the current gameweek once FPL confirms it, and pays the prize into the wallet", () => {
    const w = sampleWorld(ctx({ final: true }));
    const amateur = w.entries.find((e) => e.slug === "amateur" && e.event === 15)!;
    expect(amateur.status).toBe("settled");
    expect(amateur.prizeKobo).toBe(37_200_00); // 4th of 930 in a ₦1,000 room: 40% shared by 10
    expect(w.transactions[0]).toMatchObject({ type: "prize", amountKobo: 37_200_00 });
    expect(w.stats.balanceKobo).toBe(19_520_00 + 37_200_00);
    expect(w.stats.wins).toBe(4);
    expect(w.notifications[0].title).toBe("You finished 4th in Amateur");
    expect(w.adminContests.filter((c) => c.event === 15).every((c) => c.status === "settled")).toBe(true);
    expect(w.revenueByGw.at(-1)!.event).toBe(15);
  });

  it("follows FPL's real gameweek: every label and date moves with it", () => {
    const w = sampleWorld(ctx({ live: 22, liveDeadline: "2027-01-30T13:30:00Z", nextDeadline: "2027-02-06T11:00:00Z" }));
    expect(w.next.event).toBe(23);
    const text = [...w.transactions.map((t) => t.detail), ...w.notifications.map((n) => `${n.title} ${n.body}`)].join(" ");
    for (const gw of gameweeksIn(text)) expect(gw).toBeGreaterThanOrEqual(22 - 9), expect(gw).toBeLessThanOrEqual(23);
    // Same history, same money.
    expect(w.stats.balanceKobo).toBe(19_520_00);
    // Activity for the current and next gameweek happens before their deadlines.
    const entryFor = (gw: number) => w.transactions.filter((t) => t.type === "entry_fee" && t.detail.endsWith(`Gameweek ${gw}`));
    for (const t of entryFor(22)) expect(Date.parse(t.date)).toBeLessThan(Date.parse("2027-01-30T13:30:00Z"));
    for (const t of entryFor(23)) expect(Date.parse(t.date)).toBeLessThan(Date.parse("2027-02-06T11:00:00Z"));
    // Newest first.
    const dates = w.transactions.map((t) => Date.parse(t.date));
    expect(dates).toEqual([...dates].sort((a, b) => b - a));
    expect(w.revenueByGw.map((r) => r.event)).toEqual(Array.from({ length: 21 }, (_, i) => i + 1));
  });

  it("needs nine past gameweeks of history, so very early weeks borrow Gameweek 10", () => {
    expect(sampleWorld(ctx({ live: 3 })).live.event).toBe(10);
    expect(sampleWorld(ctx({ live: 38 })).live.event).toBe(37);
  });

  it("puts the linked team and its real points in the room tables", () => {
    const w = sampleWorld(ctx({ me: { team: "Real Team FC", points: 58 } }));
    const amateur = w.room("amateur")!;
    const board = w.leaderboard("amateur", 15, amateur.live.entrants, amateur.live.myRank, amateur.live.myPoints, 25);
    const me = board.rows.find((r) => r.isMe)!;
    expect(me).toMatchObject({ team: "Real Team FC", points: 58, rank: 4 });
  });

  it("keeps every table in order with a clear gap at the prize line", () => {
    for (const final of [false, true]) {
      const w = sampleWorld(ctx({ final }));
      for (const room of ROOMS) {
        for (let event = w.live.event - 5; event <= w.live.event; event++) {
          const r = w.contestResult(room.slug, event, 40);
          if (!r || r.status === "cancelled") continue;
          const pts = r.board.rows.map((x) => x.points);
          expect(pts, `${room.slug} GW${event}`).toEqual([...pts].sort((a, b) => b - a));
          const w0 = r.winners;
          if (r.board.rows[w0]) expect(r.board.rows[w0].points, `${room.slug} GW${event} prize line`).toBeLessThan(r.board.rows[w0 - 1].points);
        }
      }
    }
  });
});

describe("linked team cookie", () => {
  it.each([
    ["1234567:v", { teamId: 1234567, verified: true }],
    ["42:u", { teamId: 42, verified: false }],
  ])("%s", (value, expected) => expect(parseTeamCookie(value)).toEqual(expected));

  it.each([undefined, "", "abc", "0:v", "12:x", "12", "99999999999:v"])("rejects %j", (value) => expect(parseTeamCookie(value)).toBeNull());
});
