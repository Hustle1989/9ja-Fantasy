"use client";

import { CircleAlertIcon, ClockIcon, ExternalLinkIcon, LinkIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { DeadlineCountdown, DeadlineText } from "@/components/game/deadline";
import { buttonVariants } from "@/components/ui/button";
import { teamStatusText, type TeamStatus } from "@/lib/preview-types";
import { cn } from "@/lib/utils";

const CHECK_EVERY_MS = 60_000;

/**
 * The words for a status, kept up to date. Once the team could have arrived (its first deadline
 * has passed, or FPL was down), it reloads the page's data every minute while the tab is open.
 */
function useTeamStatus(status: TeamStatus) {
  const router = useRouter();
  const [now, setNow] = useState<Date | null>(null);
  const { problem, deadline, firstEvent } = status;

  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const clock = setInterval(tick, 1000);
    return () => clearInterval(clock);
  }, []);

  const due = now !== null && problem !== "not-found" && (deadline ? now >= new Date(deadline) : firstEvent === null);
  useEffect(() => {
    if (!due) return;
    const check = () => {
      if (document.visibilityState === "visible") router.refresh();
    };
    // The first check comes soon, because the server may have answered from its cache.
    const soon = setTimeout(check, 5_000);
    const id = setInterval(check, CHECK_EVERY_MS);
    return () => {
      clearTimeout(soon);
      clearInterval(id);
    };
  }, [due, router]);

  return { ...teamStatusText(status, now), countingDown: deadline !== null && !due };
}

/** One paragraph, for screens where the team is only part of the page. `note` adds what else is on that screen. */
export function TeamNotice({ status, note, className }: { status: TeamStatus; note?: string; className?: string }) {
  const { title, body, countingDown } = useTeamStatus(status);
  const Icon = status.problem === "no-picks" ? ClockIcon : CircleAlertIcon;
  return (
    <div className={cn("flex items-start gap-3 rounded-2xl bg-warning/10 px-4 py-3 text-left text-sm", className)}>
      <Icon className="mt-0.5 size-4 shrink-0 text-orange-text" />
      <div className="space-y-1">
        <p className="font-semibold">{title}</p>
        {countingDown && <DeadlineText deadline={status.deadline} className="block font-medium" />}
        <p className="text-muted-foreground">
          {body}
          {note && ` ${note}`}
        </p>
      </div>
    </div>
  );
}

/** Takes the place of the pitch on My team. */
export function TeamPanel({ status }: { status: TeamStatus }) {
  const { title, body, countingDown } = useTeamStatus(status);
  const Icon = status.problem === "no-picks" ? ClockIcon : CircleAlertIcon;
  return (
    <section className="flex flex-col items-center rounded-3xl bg-card px-5 py-12 text-center ring-1 ring-foreground/8 sm:px-10">
      <span className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <Icon className="size-7" />
      </span>
      <h2 className="mt-5 max-w-lg font-display text-2xl font-extrabold tracking-tight text-balance">{title}</h2>
      {countingDown && (
        <>
          <DeadlineText deadline={status.deadline} withRelative={false} className="mt-2 font-medium" />
          <DeadlineCountdown deadline={status.deadline} className="mt-4" />
        </>
      )}
      <p className="mt-4 max-w-lg text-muted-foreground">{body}</p>
      {status.problem === "not-found" && (
        <Link href="/onboarding/fpl" className={cn(buttonVariants(), "mt-6 h-11 rounded-xl px-5 font-bold")}>
          <LinkIcon /> Link your team again
        </Link>
      )}
      {status.problem === "no-picks" && (
        <a
          href="https://fantasy.premierleague.com/my-team"
          target="_blank"
          rel="noreferrer"
          className={cn(buttonVariants({ variant: "outline" }), "mt-6 h-11 rounded-xl px-5")}
        >
          See my squad on FPL <ExternalLinkIcon />
        </a>
      )}
    </section>
  );
}
