// Plain data passed from server pages to client components in the design preview.

export type TeamInfo = {
  name: string;
  /** Real FPL team id, or null for the sample team. */
  id: number | null;
  linked: boolean;
  verified: boolean;
};

export type ShellInfo = {
  source: "fpl" | "sample";
  phase: "live" | "provisional" | "final";
  /** e.g. "Gameweek 15 live" or "Gameweek 15 final". */
  chip: string;
  nextName: string;
  nextDeadline: string | null;
  balanceKobo: number;
  unread: number;
  team: TeamInfo;
};

/** "Eko Eleven · sample team" or "Real Team FC · FPL 1234567". */
export function teamLine(team: TeamInfo) {
  return team.id ? `${team.name} · FPL ${team.id}` : `${team.name} · sample team`;
}

/** Reads the linked-team cookie: `<teamId>:v` (verified) or `<teamId>:u` (linked without the code check). */
export function parseTeamCookie(value: string | undefined): { teamId: number; verified: boolean } | null {
  const m = value?.match(/^(\d{1,10}):([vu])$/);
  if (!m) return null;
  const teamId = Number(m[1]);
  return Number.isSafeInteger(teamId) && teamId > 0 && teamId < 2_147_483_647 ? { teamId, verified: m[2] === "v" } : null;
}
