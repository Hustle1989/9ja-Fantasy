"use client";

import { BadgeCheckIcon, CameraIcon, KeyRoundIcon, LogOutIcon, PhoneIcon, ShirtIcon, Trash2Icon } from "lucide-react";
import Link from "next/link";
import { type FormEvent, useState } from "react";
import { toast } from "sonner";
import { WaveBackdrop } from "@/components/brand/wave-backdrop";
import { SectionTitle } from "@/components/page-header";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { DEMO_USER } from "@/lib/demo/data";
import { formatNaira } from "@/lib/money";
import { type TeamInfo, teamLine } from "@/lib/preview-types";

const PREFS = [
  { id: "results", label: "Results and prizes", hint: "When a room you're in settles", on: true },
  { id: "deadline", label: "Deadline reminders", hint: "24 hours before each gameweek deadline", on: true },
  { id: "wallet", label: "Wallet activity", hint: "Top-ups, refunds and withdrawals", on: true },
  { id: "news", label: "News and offers", hint: "New rooms and features, a few times a season", on: false },
];

function Field({ id, label, defaultValue, type = "text", verified, disabled }: { id: string; label: string; defaultValue: string; type?: string; verified?: boolean; disabled?: boolean }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="flex items-center gap-1.5">
        {label}
        {verified && (
          <span className="inline-flex items-center gap-0.5 text-xs font-medium text-primary">
            <BadgeCheckIcon className="size-3.5" /> Verified
          </span>
        )}
      </Label>
      <Input id={id} type={type} defaultValue={defaultValue} disabled={disabled} className="h-11 rounded-xl" />
    </div>
  );
}

export function ProfileView({
  team,
  stats,
}: {
  team: TeamInfo;
  stats: { entries: number; wins: number; winningsKobo: number; balanceKobo: number };
}) {
  const [saving, setSaving] = useState(false);
  function save(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      toast.success("Profile saved", { description: "Preview only, nothing was stored." });
    }, 600);
  }

  return (
    <div className="space-y-8">
      <section className="overflow-hidden rounded-3xl bg-card ring-1 ring-foreground/8">
        <div className="bg-brand relative isolate h-28">
          <WaveBackdrop opacity={0.15} />
        </div>
        <div className="flex flex-wrap items-end gap-4 px-5 pb-5 sm:px-6">
          <div className="relative -mt-12">
            <Avatar className="size-24 ring-4 ring-card">
              <AvatarFallback className="bg-primary font-display text-3xl font-bold text-primary-foreground">{DEMO_USER.initials}</AvatarFallback>
            </Avatar>
            <button
              type="button"
              onClick={() => toast("Photo uploads aren't part of the preview")}
              className="absolute right-0 bottom-0 flex size-8 items-center justify-center rounded-full bg-orange text-orange-foreground shadow ring-2 ring-card"
              aria-label="Change photo"
            >
              <CameraIcon className="size-4" />
            </button>
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="font-display text-2xl font-extrabold tracking-tight">{DEMO_USER.name}</h1>
            <p className="text-sm text-muted-foreground">
              {team.name} · playing since {DEMO_USER.joined}
            </p>
          </div>
          <dl className="flex gap-6 text-sm">
            {[
              ["Entries", stats.entries],
              ["Wins", stats.wins],
              ["Winnings", formatNaira(stats.winningsKobo)],
            ].map(([k, v]) => (
              <div key={k as string}>
                <dt className="text-muted-foreground">{k}</dt>
                <dd className="font-display text-lg font-bold">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-8">
          <section>
            <SectionTitle>Personal details</SectionTitle>
            <form onSubmit={save} className="space-y-4 rounded-2xl bg-card p-5 ring-1 ring-foreground/8">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field id="name" label="Full name" defaultValue={DEMO_USER.name} />
                <Field id="dob" label="Date of birth" type="date" defaultValue={DEMO_USER.dob} disabled />
                <Field id="email" label="Email" type="email" defaultValue={DEMO_USER.email} verified />
                <Field id="phone" label="Phone" type="tel" defaultValue={DEMO_USER.phone} verified />
              </div>
              <p className="text-xs text-muted-foreground">
                Your date of birth can&apos;t be changed. Contact support if it&apos;s wrong. A verified phone is needed before you
                withdraw, and lets you sign in with a text code.
              </p>
              <div className="flex justify-end">
                <Button type="submit" disabled={saving} className="h-10 rounded-xl px-5 font-bold">
                  Save changes
                </Button>
              </div>
            </form>
          </section>

          <section>
            <SectionTitle>Email notifications</SectionTitle>
            <ul className="divide-y rounded-2xl bg-card ring-1 ring-foreground/8">
              {PREFS.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-4 px-5 py-3.5">
                  <label htmlFor={`pref-${p.id}`} className="cursor-pointer">
                    <p className="font-medium">{p.label}</p>
                    <p className="text-sm text-muted-foreground">{p.hint}</p>
                  </label>
                  <Switch id={`pref-${p.id}`} defaultChecked={p.on} />
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="space-y-8">
          <section>
            <SectionTitle>Linked accounts</SectionTitle>
            <ul className="divide-y rounded-2xl bg-card ring-1 ring-foreground/8">
              <li className="flex items-center gap-3 px-4 py-3.5">
                <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                  <ShirtIcon className="size-5" />
                </span>
                <div className="flex-1">
                  <p className="font-medium">{team.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {team.linked ? `FPL team ${team.id}${team.verified ? "" : " · not verified"}` : teamLine(team)}
                  </p>
                </div>
                <Link href={team.linked ? "/my-team" : "/onboarding/fpl"} className="text-sm font-semibold text-primary hover:underline">
                  {team.linked ? "View" : "Link"}
                </Link>
              </li>
              <li className="flex items-center gap-3 px-4 py-3.5">
                <span className="flex size-10 items-center justify-center rounded-xl bg-ink text-ink-foreground">
                  <PhoneIcon className="size-5" />
                </span>
                <div className="flex-1">
                  <p className="font-medium">{DEMO_USER.phone}</p>
                  <p className="text-sm text-muted-foreground">Sign-in codes and withdrawals</p>
                </div>
                <BadgeCheckIcon className="size-5 text-primary" aria-label="Verified" />
              </li>
            </ul>
          </section>

          <section>
            <SectionTitle>Security</SectionTitle>
            <div className="space-y-2 rounded-2xl bg-card p-2 ring-1 ring-foreground/8">
              <Button variant="ghost" className="h-11 w-full justify-start rounded-xl" onClick={() => toast("A reset link would be emailed to you")}>
                <KeyRoundIcon /> Change password
              </Button>
              <Link href="/" className="flex h-11 w-full items-center gap-2 rounded-xl px-2.5 text-sm font-medium hover:bg-muted">
                <LogOutIcon className="size-4" /> Sign out
              </Link>
            </div>
          </section>

          <section className="rounded-2xl p-4 ring-1 ring-destructive/25">
            <p className="font-semibold">Delete account</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Withdraw your balance first. Transaction records are kept for audit with your personal details removed.
            </p>
            <Tooltip>
              <TooltipTrigger render={<span className="mt-3 inline-block" />}>
                <Button variant="destructive" disabled className="h-9 rounded-xl">
                  <Trash2Icon /> Delete account
                </Button>
              </TooltipTrigger>
              <TooltipContent>Your balance is {formatNaira(stats.balanceKobo)}. Withdraw it first.</TooltipContent>
            </Tooltip>
          </section>
        </div>
      </div>
    </div>
  );
}
