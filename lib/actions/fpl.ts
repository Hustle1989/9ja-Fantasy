"use server";
// Server Actions for the real backend. Not wired into the UI during the design preview.

import { and, eq, isNull, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb, schema } from "@/db";
import { ensureAccount, getProfile } from "@/lib/account";
import type { ActionState } from "@/lib/action-state";
import { getUser } from "@/lib/auth/server";
import { FplNotFoundError, fpl } from "@/lib/fpl/client";
import { parseTeamId } from "@/lib/fpl/schemas";
import { makeVerifyCode, nameHasCode, stripCode } from "@/lib/fpl/verify-code";
import { ageOn } from "@/lib/format";

const { profiles } = schema;

async function lookUp(teamId: number) {
  try {
    return { entry: await fpl.entry(teamId) };
  } catch (err) {
    if (err instanceof FplNotFoundError) {
      return { error: `We couldn't find FPL team ${teamId}. Check the number and try again.` };
    }
    return { error: "FPL isn't responding right now. Please try again in a minute." };
  }
}

const isUniqueViolation = (err: unknown) => {
  const e = err as { code?: string; cause?: { code?: string } };
  return e?.code === "23505" || e?.cause?.code === "23505";
};

export async function linkTeamAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await getUser();
  if (!user) return { ok: false, message: "Please sign in again." };
  await ensureAccount(user);
  const profile = await getProfile(user.id);
  if (profile?.fpl_verified_at) return { ok: true, message: "Your FPL team is already verified." };

  const teamId = parseTeamId(String(formData.get("team") ?? ""));
  if (!teamId) {
    return { ok: false, message: "Enter your FPL team ID (numbers only), or paste the link to your FPL points page." };
  }

  let dob = profile?.date_of_birth ?? null;
  if (!dob) {
    const raw = String(formData.get("dob") ?? "");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(raw) || Number.isNaN(Date.parse(raw))) {
      return { ok: false, message: "Enter your date of birth." };
    }
    const age = ageOn(raw);
    if (age > 120 || age < 0) return { ok: false, message: "Check your date of birth." };
    if (age < 18) return { ok: false, message: "You must be 18 or older to play on 9ja Fantasy." };
    dob = raw;
  }

  const db = getDb();
  const owner = await db.query.profiles.findFirst({ where: eq(profiles.fpl_team_id, teamId) });
  if (owner && owner.user_id !== user.id) {
    return { ok: false, message: "That FPL team is already linked to another 9ja Fantasy account." };
  }

  const found = await lookUp(teamId);
  if (!found.entry) return { ok: false, message: found.error };

  const code =
    profile?.fpl_pending_team_id === teamId && profile.fpl_verify_code ? profile.fpl_verify_code : makeVerifyCode();
  await db
    .update(profiles)
    .set({
      fpl_pending_team_id: teamId,
      fpl_team_name: found.entry.name,
      fpl_verify_code: code,
      date_of_birth: dob,
      updated_at: sql`now()`,
    })
    .where(and(eq(profiles.user_id, user.id), isNull(profiles.fpl_verified_at)));

  revalidatePath("/onboarding/fpl");
  return { ok: true, message: `Found “${found.entry.name}”.` };
}

export async function verifyTeamAction(_prev: ActionState, _formData: FormData): Promise<ActionState> {
  const user = await getUser();
  if (!user) return { ok: false, message: "Please sign in again." };
  const profile = await getProfile(user.id);
  if (profile?.fpl_verified_at) return { ok: true, message: "Your FPL team is verified." };
  if (!profile?.fpl_pending_team_id || !profile.fpl_verify_code) {
    return { ok: false, message: "Enter your FPL team ID first." };
  }

  const found = await lookUp(profile.fpl_pending_team_id);
  if (!found.entry) return { ok: false, message: found.error };
  const code = profile.fpl_verify_code;
  if (!nameHasCode(found.entry.name, code)) {
    return {
      ok: false,
      message: `FPL still shows your team name as “${found.entry.name}”. Add ${code} to it, save, and try again. FPL can take a minute or two to update.`,
    };
  }

  try {
    await getDb()
      .update(profiles)
      .set({
        fpl_team_id: profile.fpl_pending_team_id,
        fpl_team_name: stripCode(found.entry.name, code),
        fpl_verified_at: sql`now()`,
        fpl_pending_team_id: null,
        fpl_verify_code: null,
        updated_at: sql`now()`,
      })
      .where(and(eq(profiles.user_id, user.id), isNull(profiles.fpl_verified_at)));
  } catch (err) {
    if (isUniqueViolation(err)) {
      return { ok: false, message: "That FPL team was just verified by another 9ja Fantasy account." };
    }
    throw err;
  }

  revalidatePath("/onboarding/fpl");
  revalidatePath("/dashboard");
  return { ok: true, message: "Verified! You can change your FPL team name back now." };
}

export async function resetTeamAction(): Promise<void> {
  const user = await getUser();
  if (!user) return;
  await getDb()
    .update(profiles)
    .set({ fpl_pending_team_id: null, fpl_verify_code: null, fpl_team_name: null, updated_at: sql`now()` })
    .where(and(eq(profiles.user_id, user.id), isNull(profiles.fpl_verified_at)));
  revalidatePath("/onboarding/fpl");
}
