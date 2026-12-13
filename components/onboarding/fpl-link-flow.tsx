"use client";

import { ArrowRightIcon, CheckIcon, CopyIcon, HashIcon, InfoIcon, PartyPopperIcon, SearchCheckIcon } from "lucide-react";
import Link from "next/link";
import { type FormEvent, useState } from "react";
import { toast } from "sonner";
import { WaveBackdrop } from "@/components/brand/wave-backdrop";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { DEMO_USER } from "@/lib/demo/data";
import { cn } from "@/lib/utils";

const STEPS = ["Team ID", "Verify", "Done"];
const CODE = "9JA-4F7K";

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

export function FplLinkFlow() {
  const [step, setStep] = useState(0);
  const [teamId, setTeamId] = useState(String(DEMO_USER.teamId));
  const [pending, setPending] = useState(false);
  const [failedOnce, setFailedOnce] = useState(false);

  function pretend(then: () => void, ms = 800) {
    setPending(true);
    setTimeout(() => {
      setPending(false);
      then();
    }, ms);
  }

  function submitId(e: FormEvent) {
    e.preventDefault();
    if (!/^\d{1,9}$/.test(teamId)) {
      toast.error("A team ID is the number in your FPL web address, like 2489117.");
      return;
    }
    pretend(() => setStep(1));
  }

  function check() {
    // First check "fails" so the preview shows the not-found-yet message too.
    pretend(() => {
      if (!failedOnce) {
        setFailedOnce(true);
        toast.warning(`We can't see ${CODE} in your team name yet`, {
          description: "FPL can take a minute to update. Check again shortly.",
        });
      } else {
        setStep(2);
      }
    }, 1100);
  }

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <div className="space-y-2">
        <p className="text-sm font-medium text-primary">Step {step + 1} of 3</p>
        <h1 className="font-display text-3xl font-extrabold tracking-tight">Link your FPL team</h1>
        <p className="text-muted-foreground">One FPL team per account. You keep managing it on the FPL site as usual.</p>
      </div>
      <Stepper step={step} />

      {step === 0 && (
        <form onSubmit={submitId} className="space-y-5 rounded-3xl bg-card p-6 ring-1 ring-foreground/8">
          <div className="space-y-1.5">
            <Label htmlFor="team-id">FPL team ID</Label>
            <div className="relative">
              <HashIcon className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="team-id"
                inputMode="numeric"
                value={teamId}
                onChange={(e) => setTeamId(e.target.value.trim())}
                className="h-12 rounded-xl pl-10 font-display text-lg font-semibold"
              />
            </div>
          </div>
          <div className="flex gap-3 rounded-2xl bg-muted/60 p-4 text-sm">
            <InfoIcon className="mt-0.5 size-4 shrink-0 text-primary" />
            <p className="text-muted-foreground">
              Sign in at fantasy.premierleague.com and open <span className="font-medium text-foreground">Points</span>. Your team
              ID is the number in the address: …/entry/<span className="font-semibold text-foreground">2489117</span>/event/15
            </p>
          </div>
          <Button type="submit" disabled={pending} className="h-11 w-full rounded-xl font-bold">
            {pending && <Spinner />} Find my team
          </Button>
        </form>
      )}

      {step === 1 && (
        <div className="space-y-5 rounded-3xl bg-card p-6 ring-1 ring-foreground/8">
          <div className="flex items-center gap-3 rounded-2xl bg-muted/60 p-4">
            <SearchCheckIcon className="size-5 text-primary" />
            <p className="text-sm">
              Found <span className="font-semibold">{DEMO_USER.teamName}</span> (team {teamId}), managed by {DEMO_USER.name}.
            </p>
          </div>
          <div className="space-y-2">
            <p className="font-semibold">Add this code to your FPL team name</p>
            <div className="flex items-center gap-2">
              <span className="flex-1 rounded-xl border-2 border-dashed border-orange/60 bg-orange/10 px-4 py-3 text-center font-display text-2xl font-black tracking-[0.2em] text-orange-text">
                {CODE}
              </span>
              <Button
                variant="outline"
                size="icon-lg"
                className="size-14 rounded-xl"
                aria-label="Copy code"
                onClick={() => {
                  navigator.clipboard?.writeText(CODE).catch(() => {});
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
              2. Add the code anywhere, for example <span className="font-medium text-foreground">{DEMO_USER.teamName} {CODE}</span>, and save.
            </li>
            <li>3. Come back here and press the button below. You can remove the code once you&apos;re verified.</li>
          </ol>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button variant="ghost" className="h-11 rounded-xl" onClick={() => setStep(0)}>
              Use a different ID
            </Button>
            <Button onClick={check} disabled={pending} className="h-11 flex-1 rounded-xl font-bold">
              {pending && <Spinner />} I&apos;ve added it, check now
            </Button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="overflow-hidden rounded-3xl ring-1 ring-foreground/8">
          <div className="bg-brand relative isolate px-6 py-10 text-center text-white">
            <WaveBackdrop opacity={0.15} />
            <PartyPopperIcon className="mx-auto size-10 text-[#ff9558]" />
            <h2 className="mt-3 font-display text-3xl font-black">You&apos;re verified</h2>
            <p className="mt-1 text-white/75">{DEMO_USER.teamName} is linked to your account. You can remove the code from your team name now.</p>
          </div>
          <div className="flex flex-col gap-3 bg-card p-6 sm:flex-row">
            <Link href="/rooms" className={cn(buttonVariants(), "h-11 flex-1 rounded-xl font-bold")}>
              Pick a room <ArrowRightIcon />
            </Link>
            <Link href="/wallet" className={cn(buttonVariants({ variant: "outline" }), "h-11 flex-1 rounded-xl")}>
              Top up wallet
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
