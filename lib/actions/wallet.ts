"use server";
// Server Actions for the real backend. Not wired into the UI during the design preview.

import * as Sentry from "@sentry/nextjs";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { ActionState } from "@/lib/action-state";
import { getUser } from "@/lib/auth/server";
import { KOBO_PER_NAIRA } from "@/lib/money";
import { TopUpError, startTopUp } from "@/lib/payments";
import { paystackMode } from "@/lib/paystack";

async function siteOrigin(): Promise<string> {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "");
  if (configured) return configured;
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

export async function topUpAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await getUser();
  if (!user) return { ok: false, message: "Please sign in again." };
  if (paystackMode() === "off") return { ok: false, message: "Top-ups aren't switched on yet." };

  const naira = Number(String(formData.get("amount") ?? "").replace(/[,\s₦]/g, ""));
  if (!Number.isInteger(naira) || naira <= 0) return { ok: false, message: "Enter a whole naira amount, like 2000." };

  let checkoutUrl: string;
  try {
    checkoutUrl = await startTopUp({ id: user.id, email: user.email }, naira * KOBO_PER_NAIRA, `${await siteOrigin()}/wallet/callback`);
  } catch (err) {
    if (err instanceof TopUpError) return { ok: false, message: err.message };
    Sentry.captureException(err, { tags: { flow: "top-up" } });
    return { ok: false, message: "Paystack couldn't start the payment. Please try again." };
  }
  redirect(checkoutUrl);
}
