"use client";

import { useEffect, useState } from "react";
import { formatDeadline } from "@/lib/format";
import { cn } from "@/lib/utils";

/** `deadline` is FPL's next deadline as an ISO string, or null when there isn't one (end of season). */
function useNextDeadline(deadline: string | null) {
  // The clock runs on the client only, so the countdown is never stale or mismatched after hydration.
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return now && deadline ? { now, deadline: new Date(deadline) } : null;
}

function parts(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
}

const pad = (n: number) => String(n).padStart(2, "0");

/** Big segmented countdown to the next gameweek deadline. */
export function DeadlineCountdown({ deadline, className, onDark = false }: { deadline: string | null; className?: string; onDark?: boolean }) {
  const t = useNextDeadline(deadline);
  const p = t ? parts(t.deadline.getTime() - t.now.getTime()) : null;
  const units: [string, string][] = [
    ["days", p ? String(p.d) : "–"],
    ["hrs", p ? pad(p.h) : "––"],
    ["min", p ? pad(p.m) : "––"],
    ["sec", p ? pad(p.s) : "––"],
  ];
  return (
    <div className={cn("flex gap-2", className)} role="timer" aria-live="off">
      {units.map(([label, value]) => (
        <div
          key={label}
          className={cn(
            "flex min-w-14 flex-col items-center rounded-xl px-2 py-1.5",
            onDark ? "bg-white/10 text-white ring-1 ring-white/15" : "bg-muted",
          )}
        >
          <span className="font-display text-2xl leading-none font-bold tabular-nums">{value}</span>
          <span className={cn("mt-1 text-[10px] font-medium tracking-wider uppercase", onDark ? "text-white/70" : "text-muted-foreground")}>
            {label}
          </span>
        </div>
      ))}
    </div>
  );
}

/** Inline "Sat, 19 Dec, 12:00 pm WAT · 5d 3h left". */
export function DeadlineText({ deadline, className, withRelative = true }: { deadline: string | null; className?: string; withRelative?: boolean }) {
  const t = useNextDeadline(deadline);
  // Before hydration, show the date without the ticking part (formatDeadline uses a fixed time zone).
  if (!deadline) return <span className={className}>No upcoming deadline</span>;
  if (!t) return <span className={className}>{formatDeadline(new Date(deadline))}</span>;
  const ms = t.deadline.getTime() - t.now.getTime();
  const p = parts(ms);
  const rel = ms <= 0 ? "closed" : p.d > 0 ? `${p.d}d ${p.h}h left` : `${p.h}h ${pad(p.m)}m left`;
  return (
    <span className={className}>
      {formatDeadline(t.deadline)}
      {withRelative && <span className="text-muted-foreground"> · {rel}</span>}
    </span>
  );
}
