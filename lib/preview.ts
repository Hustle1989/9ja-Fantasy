// What every screen of the design preview needs for one request: FPL's real gameweek, the
// visitor's linked FPL team (from a cookie, no accounts yet) and the sample rooms, wallet and
// admin data built around that gameweek.
import "server-only";
import { cookies } from "next/headers";
import { cache } from "react";
import { SAMPLE_SQUAD, SAMPLE_TEAM, type SampleWorld, sampleWorld, type SquadSlot } from "@/lib/demo/data";
import { type GameweekState, getGameweek, getManagerTeam, type ManagerTeam } from "@/lib/fpl/view";
import { parseTeamCookie, type ShellInfo, type TeamInfo, type TeamStatus } from "@/lib/preview-types";

export const TEAM_COOKIE = "fpl_team";
export const VERIFY_COOKIE = "fpl_verify";

export type Viewer = {
  /** A real FPL team is linked (by the onboarding flow, or FPL_TEAM_ID in the environment). */
  linked: boolean;
  /** The link was confirmed with a code in the team name. */
  verified: boolean;
  teamId: number | null;
  teamName: string;
  /** Points in the current gameweek, after transfer hits. Null when a linked team has none to show. */
  points: number | null;
  /** Empty when a linked team has no squad to show: sample players never appear under a real team's name. */
  squad: SquadSlot[];
  /** Real FPL data for the linked team; null for the sample team or when there is none to show. */
  team: ManagerTeam | null;
  /** Why a linked team has no squad or points to show; null when all is well. */
  status: TeamStatus | null;
};

async function linkedTeam() {
  const fromCookie = parseTeamCookie((await cookies()).get(TEAM_COOKIE)?.value);
  if (fromCookie) return fromCookie;
  const fromEnv = Number(process.env.FPL_TEAM_ID);
  return Number.isSafeInteger(fromEnv) && fromEnv > 0 ? { teamId: fromEnv, verified: false } : null;
}

const sampleViewer = (): Viewer => ({
  linked: false,
  verified: false,
  teamId: null,
  teamName: SAMPLE_TEAM.name,
  points: SAMPLE_TEAM.points,
  squad: SAMPLE_SQUAD,
  team: null,
  status: null,
});

async function getViewer(gw: GameweekState): Promise<Viewer> {
  const link = await linkedTeam();
  if (!link) return sampleViewer();
  const res = await getManagerTeam(link.teamId, gw);
  if (res.ok) {
    return {
      linked: true,
      verified: link.verified,
      teamId: link.teamId,
      teamName: res.team.teamName,
      points: res.team.points,
      squad: res.team.squad,
      team: res.team,
      status: null,
    };
  }
  const teamName = res.teamName ?? `FPL team ${link.teamId}`;
  const firstEvent = res.firstEvent ?? null;
  return {
    linked: true,
    verified: link.verified,
    teamId: link.teamId,
    teamName,
    points: null,
    squad: [],
    team: null,
    status: {
      problem: res.reason,
      teamId: link.teamId,
      teamName,
      managerName: res.managerName ?? null,
      event: gw.current?.event ?? null,
      firstEvent,
      deadline: firstEvent !== null && firstEvent === gw.next?.event ? gw.next.deadline : null,
    },
  };
}

function worldFor(gw: GameweekState, me: { team: string; points: number }): SampleWorld {
  return sampleWorld({
    live: gw.current?.event ?? 15,
    final: gw.current?.phase === "final",
    liveDeadline: gw.current?.deadline ?? null,
    nextDeadline: gw.next?.deadline ?? null,
    me,
  });
}

/** For signed-in screens: reads the linked-team cookie, so the page renders per request. */
export const getPreview = cache(async () => {
  const gw = await getGameweek();
  const viewer = await getViewer(gw);
  // The rooms are sample data. A linked team takes the viewer's place in them once it has real points;
  // until then the sample team keeps it, so made-up points never appear under a real team's name.
  const me = viewer.points === null ? { team: SAMPLE_TEAM.name, points: SAMPLE_TEAM.points } : { team: viewer.teamName, points: viewer.points };
  const world = worldFor(gw, me);
  return { gw, viewer, world };
});

/** For public and admin screens: no cookies, so pages can be cached and served to everyone. */
export const getPublicPreview = cache(async () => {
  const gw = await getGameweek();
  const world = worldFor(gw, { team: SAMPLE_TEAM.name, points: SAMPLE_TEAM.points });
  return { gw, world };
});

// ---------- Labels shared by several screens ----------

export type GameweekLabels = ReturnType<typeof gameweekLabels>;

/** Short wording for where the current gameweek is, e.g. for the header chip and status badges. */
export function gameweekLabels(gw: GameweekState, world: SampleWorld) {
  const phase = gw.current?.phase ?? "live";
  const live = world.live;
  return {
    source: gw.source,
    phase,
    liveName: live.name,
    liveEvent: live.event,
    nextName: world.next.name,
    nextEvent: world.next.event,
    nextDeadline: gw.next?.deadline ?? null,
    /** "Gameweek 15 live" / "Gameweek 15 · checking scores" / "Gameweek 15 final". */
    chip: phase === "live" ? `${live.name} live` : phase === "provisional" ? `${live.name} · checking scores` : `${live.name} final`,
    /** Status badge for the current gameweek's rooms. */
    roomStatus: live.final ? ("settled" as const) : ("live" as const),
    roomStatusLabel: live.final ? "Final" : phase === "provisional" ? "Awaiting FPL" : "Live estimate",
    matches: gw.current ? { played: gw.current.matchesPlayed, total: gw.current.matchesTotal } : null,
  };
}

export function teamInfo(viewer: Viewer): TeamInfo {
  return { name: viewer.teamName, id: viewer.teamId, linked: viewer.linked, verified: viewer.verified };
}

export async function getShellInfo(): Promise<ShellInfo> {
  const { gw, viewer, world } = await getPreview();
  const labels = gameweekLabels(gw, world);
  return {
    source: gw.source,
    phase: labels.phase,
    chip: labels.chip,
    nextName: labels.nextName,
    nextDeadline: labels.nextDeadline,
    balanceKobo: world.stats.balanceKobo,
    unread: world.unread,
    team: teamInfo(viewer),
  };
}
