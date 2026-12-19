// Plain data passed from server pages to client components in the design preview.

export type TeamInfo = {
  name: string;
  /** Real FPL team id, or null for the sample team. */
  id: number | null;
  linked: boolean;
  verified: boolean;
};

/** A linked team that has no squad or points to show yet, and why. */
export type TeamStatus = {
  problem: "not-found" | "no-picks" | "unavailable";
  teamId: number;
  teamName: string;
  managerName: string | null;
  /** FPL's current gameweek, if we know it. */
  event: number | null;
  /** The team's first gameweek, when that is still to come. */
  firstEvent: number | null;
  /** That gameweek's deadline, when FPL starts showing the team's players. */
  deadline: string | null;
};

/** Plain words for a team status. `now` is null until the page knows the visitor's clock. */
export function teamStatusText(s: TeamStatus, now: Date | null): { title: string; body: string } {
  if (s.problem === "not-found") {
    return {
      title: `FPL can't find team ${s.teamId}`,
      body: "Team IDs change every season, so yours may have a new one. Link your team again with the ID from your FPL Points page.",
    };
  }
  if (s.problem === "unavailable") {
    return {
      title: "FPL isn't answering right now",
      body: "Your team is still linked. This page keeps checking, and your players and points will be back when FPL is.",
    };
  }
  if (s.firstEvent === null) {
    return {
      title: `FPL hasn't shared this team's ${s.event ? `Gameweek ${s.event} ` : ""}players yet`,
      body: "Your team is linked. This page keeps checking, and your players will show as soon as FPL shares them.",
    };
  }
  if (s.deadline && now && now >= new Date(s.deadline)) {
    return {
      title: `Waiting for FPL to share Gameweek ${s.firstEvent} teams`,
      body: "The deadline has passed. FPL takes a little while to update, and this page keeps checking until your players are in.",
    };
  }
  return {
    title: `Your players will show after the Gameweek ${s.firstEvent} deadline`,
    body: `Your team is linked, and Gameweek ${s.firstEvent} is its first. FPL keeps a new team's players private until its first deadline passes. Then they'll appear under My team on their own, with nothing more for you to do.`,
  };
}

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

/** Whether the visitor's page is on https: the browser's own Origin header first, then what the proxy says. */
export function isHttpsPage(origin: string | null, forwardedProto: string | null): boolean {
  if (origin && origin !== "null") return origin.startsWith("https://");
  return forwardedProto?.split(",")[0].trim() !== "http";
}
