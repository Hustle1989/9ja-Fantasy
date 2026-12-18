import { ArrowDownRightIcon, ArrowUpRightIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

function Sparkline({ values }: { values: number[] }) {
  const w = 96;
  const h = 28;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const pts = values.map((v, i) => [(i / (values.length - 1)) * (w - 4) + 2, h - 3 - ((v - min) / span) * (h - 6)] as const);
  const last = pts[pts.length - 1];
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} aria-hidden className="ml-auto hidden shrink-0 overflow-visible sm:block">
      <polyline
        points={pts.map(([x, y]) => `${x},${y}`).join(" ")}
        fill="none"
        stroke="var(--chart-muted)"
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <circle cx={last[0]} cy={last[1]} r="4" fill="var(--chart-1)" stroke="var(--card)" strokeWidth="2" />
    </svg>
  );
}

/**
 * One number with its label. Sentence-case label, semibold value, an optional change
 * with its period named, and an optional sparkline whose current point is the accent.
 */
export function StatTile({
  label,
  value,
  delta,
  deltaLabel,
  hint,
  icon,
  trend,
  className,
}: {
  label: string;
  value: ReactNode;
  delta?: { value: string; direction: "up" | "down"; good?: boolean };
  deltaLabel?: string;
  hint?: ReactNode;
  icon?: ReactNode;
  trend?: number[];
  className?: string;
}) {
  const good = delta ? (delta.good ?? delta.direction === "up") : false;
  const Arrow = delta?.direction === "down" ? ArrowDownRightIcon : ArrowUpRightIcon;
  return (
    <div className={cn("flex min-w-0 flex-col gap-2 rounded-2xl bg-card p-4 ring-1 ring-foreground/8", className)}>
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">{label}</p>
        {icon && <span className="text-muted-foreground [&_svg]:size-4">{icon}</span>}
      </div>
      {/* The number never gives way to the sparkline: when both don't fit, the sparkline wraps below. */}
      <div className="flex flex-wrap items-end justify-between gap-x-3 gap-y-1">
        <p className="max-w-full truncate font-display text-xl font-semibold tracking-tight sm:text-[1.7rem]">{value}</p>
        {trend && <Sparkline values={trend} />}
      </div>
      {(delta || hint) && (
        <p className="flex flex-wrap items-center gap-x-1.5 text-xs text-muted-foreground">
          {delta && (
            <span className={cn("inline-flex items-center gap-0.5 font-semibold", good ? "text-primary" : "text-destructive")}>
              <Arrow className="size-3.5" />
              {delta.value}
            </span>
          )}
          {delta && deltaLabel && <span>{deltaLabel}</span>}
          {hint}
        </p>
      )}
    </div>
  );
}
