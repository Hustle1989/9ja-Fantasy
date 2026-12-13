import { Fragment } from "react";
import { ArrowDownIcon, ArrowUpIcon, MinusIcon } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import type { LeaderRow } from "@/lib/demo/data";
import { formatNaira } from "@/lib/money";
import { cn } from "@/lib/utils";

function initials(name: string) {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function RankChip({ rank }: { rank: number }) {
  return (
    <span
      className={cn(
        "inline-flex size-7 items-center justify-center rounded-full font-display text-sm font-bold tabular-nums",
        rank === 1 && "bg-orange text-orange-foreground",
        (rank === 2 || rank === 3) && "bg-ink text-ink-foreground",
        rank > 3 && "text-muted-foreground",
      )}
    >
      {rank}
    </span>
  );
}

function Move({ move }: { move: number }) {
  if (move === 0) return <MinusIcon aria-label="No change" className="size-3 text-muted-foreground" />;
  const up = move > 0;
  const Icon = up ? ArrowUpIcon : ArrowDownIcon;
  return (
    <span
      className={cn("inline-flex items-center text-[11px] font-semibold", up ? "text-primary" : "text-destructive")}
      aria-label={`${up ? "Up" : "Down"} ${Math.abs(move)}`}
    >
      <Icon className="size-3" />
      {Math.abs(move)}
    </span>
  );
}

function Row({ row, inPrizes }: { row: LeaderRow; inPrizes: boolean }) {
  return (
    <li
      className={cn(
        "grid grid-cols-[2.5rem_1fr_auto] items-center gap-3 px-3 py-2.5 sm:grid-cols-[2.5rem_1fr_6rem_4.5rem_6.5rem] sm:px-4",
        row.isMe && "bg-primary/8 ring-1 ring-primary/30 ring-inset",
      )}
    >
      <div className="flex flex-col items-center gap-0.5">
        <RankChip rank={row.rank} />
        <Move move={row.move} />
      </div>
      <div className="flex min-w-0 items-center gap-2.5">
        <Avatar className="hidden size-8 sm:flex">
          <AvatarFallback className={cn("text-[11px] font-semibold", row.isMe && "bg-primary text-primary-foreground")}>
            {initials(row.manager)}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="truncate font-semibold">
            {row.team}
            {row.isMe && (
              <span className="ml-1.5 rounded-full bg-primary px-1.5 py-0.5 align-middle text-[10px] font-bold text-primary-foreground">
                YOU
              </span>
            )}
          </p>
          <p className="truncate text-xs text-muted-foreground">{row.manager}</p>
        </div>
      </div>
      <span className="hidden text-sm text-muted-foreground sm:block">{row.captain} (C)</span>
      <span className="text-right font-display text-lg font-bold tabular-nums">{row.points}</span>
      <span className={cn("hidden text-right text-sm tabular-nums sm:block", inPrizes ? "font-semibold text-primary" : "text-muted-foreground")}>
        {inPrizes ? formatNaira(row.prizeKobo) : "–"}
      </span>
    </li>
  );
}

/** A room table. Rows in the prize places get the prize; a line marks the cut-off. */
export function Leaderboard({
  rows,
  me,
  winners,
  className,
  live = false,
}: {
  rows: LeaderRow[];
  me?: LeaderRow | null;
  winners: number;
  className?: string;
  live?: boolean;
}) {
  return (
    <div className={cn("overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/8", className)}>
      <div className="grid grid-cols-[2.5rem_1fr_auto] gap-3 border-b bg-muted/50 px-3 py-2 text-xs font-medium text-muted-foreground sm:grid-cols-[2.5rem_1fr_6rem_4.5rem_6.5rem] sm:px-4">
        <span className="text-center">#</span>
        <span>Team</span>
        <span className="hidden sm:block">Captain</span>
        <span className="text-right">{live ? "Live pts" : "Points"}</span>
        <span className="hidden text-right sm:block">Prize</span>
      </div>
      <ol className="divide-y">
        {rows.map((row) => (
          <Fragment key={row.rank}>
            <Row row={row} inPrizes={row.rank <= winners} />
            {row.rank === winners && rows.length > winners && (
              <li className="flex items-center gap-2 px-4 py-1.5 text-[11px] font-semibold tracking-wide text-orange-text uppercase">
                <span className="h-px flex-1 bg-orange/50" />
                Prize line · top {winners} paid
                <span className="h-px flex-1 bg-orange/50" />
              </li>
            )}
          </Fragment>
        ))}
        {me && (
          <>
            <li className="px-4 py-1 text-center text-xs text-muted-foreground">⋯</li>
            <Row row={me} inPrizes={false} />
          </>
        )}
      </ol>
    </div>
  );
}
