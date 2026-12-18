"use server";

// Linking an FPL team in the design preview. There are no accounts yet, so the linked team
// lives in a cookie. Ownership is checked for real: we show a code, the manager adds it to
// their FPL team name, and we read the name back from FPL.
import { refresh } from "next/cache";
import { cookies } from "next/headers";
import { parseTeamId } from "@/lib/fpl/schemas";
import { makeVerifyCode, nameHasCode, stripCode } from "@/lib/fpl/verify-code";
import { fetchEntryUncached } from "@/lib/fpl/view";
import { TEAM_COOKIE, VERIFY_COOKIE } from "@/lib/preview";

const base = { httpOnly: true, sameSite: "lax" as const, secure: process.env.NODE_ENV === "production", path: "/" };

export type FoundTeam = { teamId: number; teamName: string; managerName: string; code: string; nameLocked: boolean };
export type FindResult = { ok: true; team: FoundTeam } | { ok: false; error: string };
export type LinkResult = { ok: true; teamName: string; verified: boolean } | { ok: false; error: string; teamName?: string };

function fplError(err: unknown, teamId: number) {
  if (err instanceof Error && err.name === "FplNotFoundError") return `FPL has no team with ID ${teamId}. Check the number in your Points page address.`;
  return "FPL isn't answering right now. Try again in a minute.";
}

async function pendingCheck() {
  const m = (await cookies()).get(VERIFY_COOKIE)?.value?.match(/^(\d{1,10}):(9JA-[A-Z0-9]{4})$/);
  return m ? { teamId: Number(m[1]), code: m[2] } : null;
}

/** Looks the team up on FPL and starts a check with a fresh code (or the one already shown for this team). */
export async function findTeam(input: string): Promise<FindResult> {
  const teamId = parseTeamId(String(input ?? ""));
  if (!teamId) return { ok: false, error: "That doesn't look like a team ID. It's the number after /entry/ in your FPL Points page address." };
  try {
    const entry = await fetchEntryUncached(teamId);
    const pending = await pendingCheck();
    const code = pending?.teamId === teamId ? pending.code : makeVerifyCode();
    (await cookies()).set(VERIFY_COOKIE, `${teamId}:${code}`, { ...base, maxAge: 60 * 60 });
    return {
      ok: true,
      team: {
        teamId,
        teamName: entry.name,
        managerName: `${entry.player_first_name} ${entry.player_last_name}`.trim(),
        code,
        nameLocked: entry.name_change_blocked === true,
      },
    };
  } catch (err) {
    return { ok: false, error: fplError(err, teamId) };
  }
}

/** Reads the team name from FPL again and links the team if the code is in it. */
export async function checkCode(): Promise<LinkResult> {
  const pending = await pendingCheck();
  if (!pending) return { ok: false, error: "That check expired. Enter your team ID again." };
  try {
    const entry = await fetchEntryUncached(pending.teamId);
    if (!nameHasCode(entry.name, pending.code)) {
      return { ok: false, error: `We can't see ${pending.code} in your team name yet.`, teamName: entry.name };
    }
    const jar = await cookies();
    jar.set(TEAM_COOKIE, `${pending.teamId}:v`, { ...base, maxAge: 60 * 60 * 24 * 365 });
    jar.delete(VERIFY_COOKIE);
    refresh();
    return { ok: true, teamName: stripCode(entry.name, pending.code), verified: true };
  } catch (err) {
    return { ok: false, error: fplError(err, pending.teamId) };
  }
}

/**
 * Preview only: shows the team's real FPL data without the name check. FPL teams are public, so
 * this reveals nothing new; a paid room would still require the check.
 */
export async function linkWithoutCheck(): Promise<LinkResult> {
  const pending = await pendingCheck();
  if (!pending) return { ok: false, error: "That check expired. Enter your team ID again." };
  try {
    const entry = await fetchEntryUncached(pending.teamId);
    const jar = await cookies();
    jar.set(TEAM_COOKIE, `${pending.teamId}:u`, { ...base, maxAge: 60 * 60 * 24 * 365 });
    jar.delete(VERIFY_COOKIE);
    refresh();
    return { ok: true, teamName: entry.name, verified: false };
  } catch (err) {
    return { ok: false, error: fplError(err, pending.teamId) };
  }
}

/** Goes back to the sample team. */
export async function unlinkTeam(): Promise<void> {
  const jar = await cookies();
  jar.delete(TEAM_COOKIE);
  jar.delete(VERIFY_COOKIE);
  refresh();
}
