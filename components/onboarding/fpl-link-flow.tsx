"use client";

import { ArrowRightIcon, CheckIcon, CopyIcon, HashIcon, InfoIcon, LockIcon, PartyPopperIcon, SearchCheckIcon, ShirtIcon } from "lucide-react";
import Link from "next/link";
import { type FormEvent, useState, useTransition } from "react";
import { toast } from "sonner";
import { checkCode, type FoundTeam, findTeam, linkWithoutCheck, unlinkTeam } from "@/app/(app)/onboarding/fpl/actions";
import { WaveBackdrop } from "@/components/brand/wave-backdrop";
import { TeamNotice } from "@/components/game/team-status";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import type { TeamStatus } from "@/lib/preview-types";
import { cn } from "@/lib/utils";

const STEPS = ["Team ID", "Verify", "Done"];

/** The team name with the code added, shortened at a word break to fit FPL's 20-character limit. */
function exampleName(name: string, code: string) {
  const room = 20 - code.length - 1;
  if (name.length <= room) return `${name} ${code}`;
  const cut = name.slice(0, room + 1).lastIndexOf(" ");
  return `${(cut > 0 ? name.slice(0, cut) : name.slice(0, room)).trim()} ${code}`;
}

function Stepper({ step }: { step: number }) {
  return (
    <ol className="flex items-center gap-2">
      {STEPS.map((label, i) => (
        <li key={label} className="flex flex-1 items-center gap-2">
          <span
            className={cn(
              "flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-bold transition",
              i < step && "bg-primary text-primary-foreground",
              i === step && "bg-orange text-orange-foreground ring-4 ring-orange/20",
              i > step && "bg-muted text-muted-foreground",
            )}
          >
            {i < step ? <CheckIcon className="size-4" /> : i + 1}
          </span>
          <span className={cn("hidden text-sm font-medium sm:block", i > step && "text-muted-foreground")}>{label}</span>
          {i < STEPS.length - 1 && <span className={cn("h-0.5 flex-1 rounded-full", i < step ? "bg-primary" : "bg-border")} />}
        </li>
      ))}
    </ol>
  );
}

export function FplLinkFlow({
  current,
  status,
  liveEvent,
}: {
  /** The team linked now, if any. */
  current: { teamId: number; teamName: string; verified: boolean } | null;
  /** Why the linked team's players can't be shown yet, if they can't. */
  status: TeamStatus | null;
  /** FPL's current gameweek, for the example address. */
  liveEvent: number;
}) {
  const [step, setStep] = useState(0);
  const [input, setInput] = useState(current ? String(current.teamId) : "");
  const [found, setFound] = useState<FoundTeam | null>(null);
  const [done, setDone] = useState<{ teamName: string; verified: boolean } | null>(null);
  const [pending, startTransition] = useTransition();
  const [action, setAction] = useState<"find" | "check" | "skip" | "unlink" | null>(null);

  function run(which: typeof action, fn: () => Promise<void>) {
    setAction(which);
    startTransition(fn);
  }

  function submitId(e: FormEvent) {
    e.preventDefault();
    run("find", async () => {
      const res = await findTeam(input);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      setFound(res.team);
      setStep(1);
    });
  }

  function check() {
    run("check", async () => {
      const res = await checkCode();
      if (res.ok) {
        setDone(res);
        setStep(2);
      } else {
        toast.warning(res.error, {
          description: res.teamName
            ? `FPL shows your team name as "${res.teamName}". Name changes can take a minute to show, so check again shortly.`
            : undefined,
        });
      }
    });
  }

  function skip() {
    run("skip", async () => {
      const res = await linkWithoutCheck();
      if (res.ok) {
        setDone(res);
        setStep(2);
      } else toast.error(res.error);
    });
  }

  function unlink() {
    run("unlink", async () => {
      await unlinkTeam();
      setInput("");
      toast.success("Unlinked. The preview is back on the sample team.");
    });
  }

  const busy = (which: typeof action) => pending && action === which;

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <div className="space-y-2">
        <p className="text-sm font-medium text-primary">Step {step + 1} of 3</p>
        <h1 className="font-display text-3xl font-extrabold tracking-tight">Link your FPL team</h1>
        <p className="text-muted-foreground">One FPL team per account. You keep managing it on the FPL site as usual.</p>
      </div>
      <Stepper step={step} />

      {step === 0 && current && (
        <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-muted/60 p-4">
          <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <ShirtIcon className="size-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold">{current.teamName}</p>
            <p className="text-sm text-muted-foreground">
              Linked now · FPL team {current.teamId}
              {current.verified ? " · verified" : " · not verified"}
            </p>
          </div>
          <Button variant="outline" className="h-9 rounded-full" disabled={pending} onClick={unlink}>
            {busy("unlink") && <Spinner />} Unlink
          </Button>
        </div>
      )}

      {step === 0 && (
        <form onSubmit={submitId} className="space-y-5 rounded-3xl bg-card p-6 ring-1 ring-foreground/8">
          <div className="space-y-1.5">
            <Label htmlFor="team-id">FPL team ID or Points page link</Label>
            <div className="relative">
              <HashIcon className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="team-id"
                inputMode="numeric"
                autoComplete="off"
                placeholder="e.g. 1234567"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="h-12 rounded-xl pl-10 font-display text-lg font-semibold"
              />
            </div>
          </div>
          <div className="flex gap-3 rounded-2xl bg-muted/60 p-4 text-sm">
            <InfoIcon className="mt-0.5 size-4 shrink-0 text-primary" />
            <p className="text-muted-foreground">
              Sign in at fantasy.premierleague.com and open <span className="font-medium text-foreground">Points</span>. Your team
              ID is the number in the address: …/entry/<span className="font-semibold text-foreground">1234567</span>/event/{liveEvent}.
              You can paste the whole link.
            </p>
          </div>
          <Button type="submit" disabled={pending || !input.trim()} className="h-11 w-full rounded-xl font-bold">
            {busy("find") && <Spinner />} Find my team
          </Button>
        </form>
      )}

      {step === 1 && found && (
        <div className="space-y-5 rounded-3xl bg-card p-6 ring-1 ring-foreground/8">
          <div className="flex items-center gap-3 rounded-2xl bg-muted/60 p-4">
            <SearchCheckIcon className="size-5 shrink-0 text-primary" />
            <p className="text-sm">
              Found <span className="font-semibold">{found.teamName}</span> (team {found.teamId}), managed by {found.managerName}.
            </p>
          </div>
          {found.nameLocked ? (
            <div className="flex gap-3 rounded-2xl bg-warning/10 p-4 text-sm">
              <LockIcon className="mt-0.5 size-4 shrink-0 text-orange-text" />
              <p>
                FPL has locked name changes for this team, so it can&apos;t be verified with a code. You can still link it to
                see your real squad and points in this preview.
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-2">
                <p className="font-semibold">Add this code to your FPL team name</p>
                <div className="flex items-center gap-2">
                  <span className="flex-1 rounded-xl border-2 border-dashed border-orange/60 bg-orange/10 px-4 py-3 text-center font-display text-2xl font-black tracking-[0.2em] text-orange-text">
                    {found.code}
                  </span>
                  <Button
                    variant="outline"
                    size="icon-lg"
                    className="size-14 rounded-xl"
                    aria-label="Copy code"
                    onClick={() => {
                      navigator.clipboard?.writeText(found.code).catch(() => {});
                      toast.success("Code copied");
                    }}
                  >
                    <CopyIcon />
                  </Button>
                </div>
              </div>
              <ol className="space-y-2 text-sm text-muted-foreground">
                <li>1. On the FPL site, go to Team details and edit your team name.</li>
                <li>
                  2. Add the code anywhere, for example{" "}
                  <span className="font-medium text-foreground">
                    {exampleName(found.teamName, found.code)}
                  </span>
                  , and save. Names can be 20 characters at most, so shorten yours for a moment if you need to.
                </li>
                <li>3. Come back here and press the button below. You can remove the code once you&apos;re verified.</li>
              </ol>
            </>
          )}
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button variant="ghost" className="h-11 rounded-xl" disabled={pending} onClick={() => setStep(0)}>
              Use a different ID
            </Button>
            {!found.nameLocked && (
              <Button onClick={check} disabled={pending} className="h-11 flex-1 rounded-xl font-bold">
                {busy("check") && <Spinner />} I&apos;ve added it, check now
              </Button>
            )}
          </div>
          <div className="border-t pt-4">
            <Button
              variant={found.nameLocked ? "default" : "link"}
              onClick={skip}
              disabled={pending}
              className={cn(found.nameLocked ? "h-11 w-full rounded-xl font-bold" : "h-auto p-0 text-muted-foreground")}
            >
              {busy("skip") && <Spinner />} Preview my team without verifying
            </Button>
            {!found.nameLocked && (
              <p className="mt-1 text-xs text-muted-foreground">
                FPL teams are public, so this only shows your squad and points. Paid rooms will need the code check.
              </p>
            )}
          </div>
        </div>
      )}

      {step === 2 && done && (
        <div className="overflow-hidden rounded-3xl ring-1 ring-foreground/8">
          <div className="bg-brand relative isolate px-6 py-10 text-center text-white">
            <WaveBackdrop opacity={0.15} />
            <PartyPopperIcon className="mx-auto size-10 text-[#ff9558]" />
            <h2 className="mt-3 font-display text-3xl font-black">{done.verified ? "You're verified" : "Team linked"}</h2>
            <p className="mt-1 text-white/75">
              {done.verified
                ? `${done.teamName} is linked to your account. You can remove the code from your team name now.`
                : `${done.teamName} is linked for this preview, without the ownership check.`}
            </p>
          </div>
          {status && (
            <div className="bg-card px-6 pt-6">
              <TeamNotice status={status} />
            </div>
          )}
          <div className="flex flex-col gap-3 bg-card p-6 sm:flex-row">
            <Link href="/my-team" className={cn(buttonVariants(), "h-11 flex-1 rounded-xl font-bold")}>
              See my team <ArrowRightIcon />
            </Link>
            <Link href="/dashboard" className={cn(buttonVariants({ variant: "outline" }), "h-11 flex-1 rounded-xl")}>
              Go to dashboard
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
