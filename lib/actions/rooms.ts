"use server";
// Server Actions for the real backend. Not wired into the UI during the design preview.

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { ActionState } from "@/lib/action-state";
import { getUser } from "@/lib/auth/server";
import { joinRoom } from "@/lib/contests";
import { formatNaira } from "@/lib/money";


const slugSchema = z.string().regex(/^[a-z0-9-]{1,40}$/);

export async function joinRoomAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await getUser();
  const parsed = slugSchema.safeParse(formData.get("slug"));
  if (!parsed.success) return { ok: false, message: "That room doesn't exist." };
  const slug = parsed.data;
  if (!user) {
    return {
      ok: false,
      message: "Sign in to join a room.",
      link: { href: `/auth/sign-in?redirectTo=/rooms/${slug}`, label: "Sign in" },
    };
  }

  const result = await joinRoom(user.id, slug);
  if (result.ok) {
    revalidatePath(`/rooms/${slug}`);
    revalidatePath("/dashboard");
    return { ok: true, message: `You're in ${result.roomName} for ${result.gameweekName}. Good luck!` };
  }
  switch (result.reason) {
    case "no_team":
      return {
        ok: false,
        message: "Link and verify your FPL team before joining a room.",
        link: { href: "/onboarding/fpl", label: "Link FPL team" },
      };
    case "closed":
      revalidatePath(`/rooms/${slug}`);
      return { ok: false, message: "Entries for this gameweek have closed." };
    case "already":
      return { ok: true, message: "You're already in this room for this gameweek." };
    case "insufficient":
      return {
        ok: false,
        message: `This room costs ${formatNaira(result.feeKobo)}, and your wallet has ${formatNaira(result.balanceKobo)}.`,
        link: { href: "/wallet", label: "Top up" },
      };
  }
}
