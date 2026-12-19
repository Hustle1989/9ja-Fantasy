import { beforeEach, describe, expect, it, vi } from "vitest";
import { SAMPLE_TEAM } from "@/lib/demo/data";
import { FplNotFoundError, FplUnavailableError } from "@/lib/fpl/client";

const mocks = vi.hoisted(() => ({ cookie: undefined as string | undefined, getJson: vi.fn() }));

vi.mock("server-only", () => ({}));
vi.mock("@sentry/nextjs", () => ({ captureException: vi.fn() }));
vi.mock("next/cache", () => ({ unstable_cache: (fn: unknown) => fn }));
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: (name: string) => (name === "fpl_team" && mocks.cookie ? { value: mocks.cookie } : undefined) }),
}));
vi.mock("@/lib/fpl/client", async (original) => ({ ...(await original<typeof import("@/lib/fpl/client")>()), getJson: mocks.getJson }));

import { getPreview } from "@/lib/preview";
import { isHttpsPage, teamStatusText } from "@/lib/preview-types";

const DEADLINE_16 = "2026-12-19T11:00:00Z";
const event = (id: number, over: object) => ({
  id, name: `Gameweek ${id}`, deadline_time: DEADLINE_16, finished: false, data_checked: false, is_current: false, is_next: false, average_entry_score: 50, highest_score: 120, ...over,
});
const bootstrap = {
  events: [event(15, { deadline_time: "2026-12-12T13:30:00Z", finished: true, data_checked: true, is_current: true }), event(16, { is_next: true })],
  teams: [{ id: 1, code: 3, name: "Arsenal", short_name: "ARS" }],
  elements: Array.from({ length: 15 }, (_, i) => ({
    id: i + 1, team: 1, web_name: `Real ${i + 1}`, first_name: "Real", second_name: `${i + 1}`, element_type: i < 2 ? 1 : i < 7 ? 2 : i < 12 ? 3 : 4, photo: null, now_cost: 50, total_points: 40, selected_by_percent: "1.0", status: "a",
  })),
  total_players: 1000,
};
const entry = (over: object) => ({
  id: 77, name: "Lagos Lions", player_first_name: "Ada", player_last_name: "Test", started_event: 1, summary_overall_points: 800, summary_overall_rank: 9, last_deadline_value: 1000, last_deadline_bank: 5, ...over,
});
const picks = {
  active_chip: null,
  entry_history: { event: 15, points: 34, event_transfers_cost: 4, value: 1000, bank: 5, overall_rank: 9 },
  picks: bootstrap.elements.map((p, i) => ({ element: p.id, position: i + 1, multiplier: i === 0 ? 2 : i < 11 ? 1 : 0, is_captain: i === 0, is_vice_captain: i === 1 })),
};

/** FPL as the tests want it: a value to answer with, or an error to fail with. */
function fpl(answers: { entry?: unknown; picks?: unknown }) {
  mocks.getJson.mockImplementation(async (path: string) => {
    const answer = path.startsWith("/bootstrap")
      ? bootstrap
      : path.startsWith("/fixtures")
        ? []
        : path.endsWith("/live/")
          ? { elements: bootstrap.elements.map((p) => ({ id: p.id, stats: { minutes: 90, total_points: 2 } })) }
          : path.endsWith("/picks/")
            ? answers.picks
            : answers.entry;
    if (answer instanceof Error) throw answer;
    return answer;
  });
}

describe("the viewer's team", () => {
  beforeEach(() => {
    mocks.cookie = "77:u";
    vi.stubEnv("FPL_TEAM_ID", "");
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });

  it("is the real squad and points when FPL has them", async () => {
    fpl({ entry: entry({}), picks });
    const { viewer, world } = await getPreview();
    expect(viewer).toMatchObject({ linked: true, teamName: "Lagos Lions", points: 30, status: null });
    expect(viewer.squad.map((s) => s.player.web)).toEqual(bootstrap.elements.map((p) => p.web_name));
    expect(world.leaderboard("rookie", 15, 100, 3, 30).rows.some((r) => r.team === "Lagos Lions")).toBe(true);
  });

  it("has no sample players or points when the team was made after the deadline", async () => {
    fpl({ entry: entry({ started_event: 16, summary_overall_points: 0, summary_overall_rank: 0, last_deadline_value: null, last_deadline_bank: null }), picks: new FplNotFoundError("/picks/") });
    const { viewer, world } = await getPreview();
    expect(viewer).toMatchObject({ linked: true, teamId: 77, teamName: "Lagos Lions", points: null, squad: [], team: null });
    expect(viewer.status).toEqual({ problem: "no-picks", teamId: 77, teamName: "Lagos Lions", managerName: "Ada Test", event: 15, firstEvent: 16, deadline: DEADLINE_16 });
    // The sample rooms keep the sample team, so its points aren't shown as this team's.
    const rows = world.leaderboard("rookie", 15, 100, 3, SAMPLE_TEAM.points).rows;
    expect(rows.some((r) => r.team === "Lagos Lions")).toBe(false);
  });

  it.each([
    ["not-found", { entry: new FplNotFoundError("/entry/77/") }, "FPL team 77"],
    ["unavailable", { entry: new FplUnavailableError("down") }, "FPL team 77"],
    ["unavailable", { entry: entry({}), picks: new FplUnavailableError("down") }, "Lagos Lions"],
  ])("has no sample players or points when FPL answers %s", async (problem, answers, teamName) => {
    fpl(answers);
    const { viewer } = await getPreview();
    expect(viewer).toMatchObject({ linked: true, teamName, points: null, squad: [], status: { problem } });
  });

  it("is the sample team when nothing is linked", async () => {
    mocks.cookie = undefined;
    fpl({});
    expect((await getPreview()).viewer).toMatchObject({ linked: false, teamName: SAMPLE_TEAM.name, points: SAMPLE_TEAM.points, status: null });
  });
});

describe("teamStatusText", () => {
  const status = { problem: "no-picks" as const, teamId: 77, teamName: "Lagos Lions", managerName: null, event: 15, firstEvent: 16, deadline: DEADLINE_16 };

  it("changes once the first deadline passes", () => {
    expect(teamStatusText(status, null).title).toBe("Your players will show after the Gameweek 16 deadline");
    expect(teamStatusText(status, new Date("2026-12-19T10:59:59Z")).title).toBe("Your players will show after the Gameweek 16 deadline");
    expect(teamStatusText(status, new Date("2026-12-19T11:00:00Z")).title).toBe("Waiting for FPL to share Gameweek 16 teams");
  });

  it("doesn't promise a date when the first gameweek isn't known", () => {
    expect(teamStatusText({ ...status, firstEvent: null, deadline: null }, new Date()).title).toBe("FPL hasn't shared this team's Gameweek 15 players yet");
  });
});

describe("isHttpsPage", () => {
  it.each([
    ["http://192.168.1.20:3000", "http", false],
    ["http://localhost:3000", null, false],
    ["https://9ja.example", "http", true], // https ends at a proxy that talks http to the app
    [null, "http", false],
    [null, "https,http", true],
    ["null", null, true],
  ])("origin %s, proto %s → %s", (origin, proto, secure) => expect(isHttpsPage(origin, proto)).toBe(secure));
});
