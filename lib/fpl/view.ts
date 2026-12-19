// Real Fantasy Premier League data for the read-only screens: the gameweek, its deadline,
// player stats and a manager's team. Responses are trimmed to what the UI shows and cached
// on the server, so a page view never costs FPL more than a request every few minutes.
// When FPL can't be reached, callers get null and fall back to sample data.
import "server-only";
import * as Sentry from "@sentry/nextjs";
import { unstable_cache } from "next/cache";
import type { Player, Position, SquadSlot } from "@/lib/demo/data";
import { type FplRequestOptions, getJson } from "./client";
import { bootstrapViewSchema, entryViewSchema, fixturesSchema, liveSchema, picksViewSchema } from "./schemas";

// A page render waits at most ~7s for FPL, then shows sample data instead.
const PAGE: FplRequestOptions = { timeoutMs: 6_000, retries: 1 };

const POSITIONS: Record<number, Position> = { 1: "GK", 2: "DEF", 3: "MID", 4: "FWD" };

// ---------- Season snapshot: gameweeks, clubs, players ----------

export type FplEventView = {
  id: number;
  name: string;
  deadline: string;
  finished: boolean;
  dataChecked: boolean;
  isCurrent: boolean;
  isNext: boolean;
  average: number | null;
  highest: number | null;
};

export type FplSnapshot = {
  events: FplEventView[];
  clubs: Record<number, { short: string; name: string }>;
  players: Player[];
  totalManagers: number;
  fetchedAt: string;
};

// bootstrap-static is ~1.8 MB, close to Next's 2 MB cache limit, so only the trimmed result is cached.
const loadSnapshot = unstable_cache(
  async (): Promise<FplSnapshot> => {
    const b = await getJson("/bootstrap-static/", bootstrapViewSchema, PAGE);
    const clubs = Object.fromEntries(b.teams.map((t) => [t.id, { short: t.short_name, name: t.name }]));
    return {
      events: b.events.map((e) => ({
        id: e.id,
        name: e.name,
        deadline: e.deadline_time,
        finished: e.finished,
        dataChecked: e.data_checked,
        isCurrent: e.is_current,
        isNext: e.is_next,
        average: e.finished || e.is_current ? e.average_entry_score : null,
        highest: e.highest_score,
      })),
      clubs,
      players: b.elements
        .filter((p) => POSITIONS[p.element_type])
        .map((p) => ({
          id: p.id,
          first: p.first_name,
          last: p.second_name,
          web: p.web_name,
          club: clubs[p.team]?.short ?? "",
          pos: POSITIONS[p.element_type],
          price: p.now_cost / 10,
          totalPts: p.total_points,
          gwPts: 0,
          ownedBy: Number.parseFloat(p.selected_by_percent) || 0,
        })),
      totalManagers: b.total_players,
      fetchedAt: new Date().toISOString(),
    };
  },
  ["fpl-snapshot-v1"],
  { revalidate: 300, tags: ["fpl"] },
);

/** Points and minutes for every player in one gameweek. */
const loadLive = unstable_cache(
  async (event: number): Promise<Record<number, [points: number, minutes: number]>> => {
    const live = await getJson(`/event/${event}/live/`, liveSchema, PAGE);
    return Object.fromEntries(live.elements.map((e) => [e.id, [e.stats.total_points, e.stats.minutes]]));
  },
  ["fpl-live-v1"],
  { revalidate: 120, tags: ["fpl"] },
);

const loadFixtures = unstable_cache(
  async (event: number) => {
    const fixtures = await getJson(`/fixtures/?event=${event}`, fixturesSchema, PAGE);
    return {
      total: fixtures.length,
      played: fixtures.filter((f) => f.finished || f.finished_provisional).length,
      inPlay: fixtures.filter((f) => f.started && !f.finished_provisional).length,
    };
  },
  ["fpl-fixtures-v1"],
  { revalidate: 120, tags: ["fpl"] },
);

async function attempt<T>(what: string, fn: () => Promise<T>): Promise<T | null> {
  try {
    return await fn();
  } catch (err) {
    Sentry.captureException(err, { tags: { fpl: what }, level: "warning" });
    console.warn(`[fpl] ${what} unavailable, using sample data:`, err instanceof Error ? err.message : err);
    return null;
  }
}

export const getSnapshot = () => attempt("bootstrap", loadSnapshot);

// ---------- The gameweek ----------

/** live: matches still to play. provisional: all played, FPL is still checking. final: FPL has confirmed the scores. */
export type GameweekPhase = "live" | "provisional" | "final";

export type GameweekState = {
  source: "fpl" | "sample";
  current: {
    event: number;
    name: string;
    deadline: string;
    phase: GameweekPhase;
    matchesPlayed: number;
    matchesTotal: number;
    inPlay: number;
    average: number | null;
    highest: number | null;
  } | null;
  next: { event: number; name: string; deadline: string } | null;
  totalManagers: number | null;
};

/** Sample state, shaped like the real thing, for when FPL is down. */
export function sampleGameweek(now = new Date()): GameweekState {
  // The next Saturday, 11:00 UTC (12:00 in Lagos).
  const d = new Date(now);
  d.setUTCHours(11, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() + ((6 - d.getUTCDay() + 7) % 7));
  if (d <= now) d.setUTCDate(d.getUTCDate() + 7);
  const prev = new Date(d.getTime() - 7 * 86_400_000);
  return {
    source: "sample",
    current: { event: 15, name: "Gameweek 15", deadline: prev.toISOString(), phase: "live", matchesPlayed: 7, matchesTotal: 10, inPlay: 0, average: null, highest: null },
    next: { event: 16, name: "Gameweek 16", deadline: d.toISOString() },
    totalManagers: null,
  };
}

export async function getGameweek(): Promise<GameweekState> {
  const snap = await getSnapshot();
  if (!snap) return sampleGameweek();
  const cur = snap.events.find((e) => e.isCurrent);
  const next = snap.events.find((e) => e.isNext);
  const fixtures = cur ? await attempt("fixtures", () => loadFixtures(cur.id)) : null;
  const total = fixtures?.total ?? 0;
  const played = fixtures?.played ?? 0;
  return {
    source: "fpl",
    current: cur
      ? {
          event: cur.id,
          name: cur.name,
          deadline: cur.deadline,
          phase: cur.dataChecked ? "final" : cur.finished || (total > 0 && played === total) ? "provisional" : "live",
          matchesPlayed: played,
          matchesTotal: total,
          inPlay: fixtures?.inPlay ?? 0,
          average: cur.average,
          highest: cur.highest,
        }
      : null,
    next: next ? { event: next.id, name: next.name, deadline: next.deadline } : null,
    totalManagers: snap.totalManagers,
  };
}

// ---------- Top performers ----------

export type TopPerformers = { event: number; name: string; phase: GameweekPhase; players: Player[] };

/**
 * The highest scorers of the current gameweek, or of the last one if no match has kicked
 * off yet. Ties go to the less-owned player, the more interesting pick.
 */
export async function getTopPerformers(gw: GameweekState, count = 4): Promise<TopPerformers | null> {
  if (gw.source !== "fpl" || !gw.current) return null;
  const snap = await getSnapshot();
  if (!snap) return null;
  const useLast = gw.current.matchesPlayed === 0 && gw.current.inPlay === 0 && gw.current.event > 1;
  const event = useLast ? gw.current.event - 1 : gw.current.event;
  const live = await attempt("live", () => loadLive(event));
  if (!live) return null;
  const players = snap.players
    .map((p) => ({ ...p, gwPts: live[p.id]?.[0] ?? 0 }))
    .sort((a, b) => b.gwPts - a.gwPts || a.ownedBy - b.ownedBy)
    .slice(0, count);
  return { event, name: `Gameweek ${event}`, phase: useLast ? "final" : gw.current.phase, players };
}

// ---------- A manager's team ----------

export type ManagerTeam = {
  teamId: number;
  teamName: string;
  managerName: string;
  overallRank: number | null;
  overallPoints: number | null;
  event: number;
  /** Gameweek points minus transfer hits: what a room is scored on. */
  points: number;
  transferCost: number;
  chip: string | null;
  valueM: number;
  bankM: number;
  squad: SquadSlot[];
};

export type ManagerLookup =
  | { ok: true; team: ManagerTeam }
  | {
      ok: false;
      reason: "not-found" | "no-picks" | "unavailable";
      /** What FPL did tell us about the team, if it answered at all. */
      teamName?: string;
      managerName?: string;
      /** The team's first gameweek, when that is still to come. */
      firstEvent?: number;
    };

const loadEntry = unstable_cache(
  async (teamId: number) => getJson(`/entry/${teamId}/`, entryViewSchema, PAGE),
  ["fpl-entry-v2"],
  { revalidate: 300, tags: ["fpl"] },
);

// A team's picks are fixed once the deadline passes, so they can be kept for longer.
const loadPicks = unstable_cache(
  async (teamId: number, event: number) => getJson(`/entry/${teamId}/event/${event}/picks/`, picksViewSchema, PAGE),
  ["fpl-picks-v1"],
  { revalidate: 900, tags: ["fpl"] },
);

/** An entry looked up fresh, for checking the verification code in a team name. */
export async function fetchEntryUncached(teamId: number) {
  return getJson(`/entry/${teamId}/`, entryViewSchema, PAGE);
}

export async function getManagerTeam(teamId: number, gw: GameweekState): Promise<ManagerLookup> {
  if (gw.source !== "fpl" || !gw.current) return { ok: false, reason: "unavailable" };
  const event = gw.current.event;
  let known: { teamName: string; managerName: string } | undefined;
  try {
    const [entry, snap] = await Promise.all([loadEntry(teamId), getSnapshot()]);
    known = { teamName: entry.name, managerName: `${entry.player_first_name} ${entry.player_last_name}`.trim() };
    let picks;
    try {
      picks = await loadPicks(teamId, event);
    } catch (err) {
      // A team made after this gameweek's deadline. FPL keeps its players private until its first deadline passes.
      if (err instanceof Error && err.name === "FplNotFoundError") {
        const started = entry.started_event ?? 0;
        return { ok: false, reason: "no-picks", ...known, firstEvent: started > event ? started : undefined };
      }
      throw err;
    }
    const live = await loadLive(event);
    if (!snap) return { ok: false, reason: "unavailable", ...known };

    const byId = new Map(snap.players.map((p) => [p.id, p]));
    const squad: SquadSlot[] = picks.picks
      .slice()
      .sort((a, b) => a.position - b.position)
      .map((pick) => {
        const base = byId.get(pick.element);
        const raw = live[pick.element]?.[0] ?? 0;
        const player: Player = base
          ? { ...base, gwPts: raw }
          : { id: pick.element, first: "", last: `Player ${pick.element}`, web: `#${pick.element}`, club: "", pos: "MID", price: 0, totalPts: 0, gwPts: raw, ownedBy: 0 };
        // FPL moves auto-subs into the XI once a gameweek is done, so position 12+ is the bench.
        const bench = pick.position > 11;
        return { player, captain: pick.is_captain, vice: pick.is_vice_captain, bench, points: bench ? raw : raw * pick.multiplier };
      });

    const h = picks.entry_history;
    // FPL's own total includes auto-subs once the gameweek is done; during it, add up the XI.
    const finished = gw.current.phase !== "live";
    const gross = finished ? h.points : squad.filter((s) => !s.bench).reduce((sum, s) => sum + s.points, 0);
    return {
      ok: true,
      team: {
        teamId,
        ...known,
        overallRank: entry.summary_overall_rank ?? h.overall_rank,
        overallPoints: entry.summary_overall_points,
        event,
        points: gross - h.event_transfers_cost,
        transferCost: h.event_transfers_cost,
        chip: picks.active_chip,
        valueM: h.value / 10,
        bankM: h.bank / 10,
        squad,
      },
    };
  } catch (err) {
    if (err instanceof Error && err.name === "FplNotFoundError") return { ok: false, reason: "not-found" };
    Sentry.captureException(err, { tags: { fpl: "manager" }, level: "warning" });
    console.warn("[fpl] team unavailable:", err instanceof Error ? err.message : err);
    return { ok: false, reason: "unavailable", ...known };
  }
}
