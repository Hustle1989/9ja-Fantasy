"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatNaira, formatNairaCompact } from "@/lib/money";
import { cn } from "@/lib/utils";

type Point = { event: number; revenueKobo: number };

function niceMax(v: number) {
  const step = 10 ** Math.floor(Math.log10(v));
  return Math.ceil(v / step) * step;
}

/**
 * Platform revenue per gameweek. One series, so one colour and no legend. Bars are at most
 * 24px wide with a rounded data end and a square baseline; each bar has a hover tooltip,
 * and the same numbers are available as a table.
 */
export function RevenueChart({ data, className }: { data: Point[]; className?: string }) {
  const [view, setView] = useState<"chart" | "table">("chart");
  const [active, setActive] = useState<number | null>(null);
  const max = niceMax(Math.max(...data.map((d) => d.revenueKobo)));
  // Split the axis so every tick is a round number (₦3M → 1M steps, ₦4M → 1M, ₦2M → 500K).
  const lead = Math.round(max / 10 ** Math.floor(Math.log10(max)));
  const steps = ({ 1: 4, 2: 4, 3: 3, 4: 4, 5: 5, 6: 3, 7: 7, 8: 4, 9: 3 } as Record<number, number>)[lead] ?? 5;
  const ticks = Array.from({ length: steps + 1 }, (_, i) => (i / steps) * max);
  const latest = data[data.length - 1];

  return (
    <div className={cn("rounded-2xl bg-card p-4 ring-1 ring-foreground/8 sm:p-5", className)}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-base font-semibold">Platform revenue by gameweek</h3>
          <p className="text-sm text-muted-foreground">60% of entry fees from settled contests</p>
        </div>
        <div className="flex rounded-lg bg-muted p-0.5" role="group" aria-label="View">
          {(["chart", "table"] as const).map((v) => (
            <Button
              key={v}
              size="sm"
              variant="ghost"
              aria-pressed={view === v}
              onClick={() => setView(v)}
              className={cn("capitalize", view === v && "bg-card shadow-sm hover:bg-card")}
            >
              {v}
            </Button>
          ))}
        </div>
      </div>

      {view === "chart" ? (
        <div className="mt-5 grid grid-cols-[3rem_1fr] gap-2">
          {/* y-axis */}
          <div className="relative h-56">
            {ticks.map((t) => (
              <span
                key={t}
                className="absolute right-0 translate-y-1/2 text-[11px] text-muted-foreground tabular-nums"
                style={{ bottom: `${(t / max) * 100}%` }}
              >
                {formatNairaCompact(t)}
              </span>
            ))}
          </div>
          <div>
            <div className="relative h-56">
              {ticks.map((t) => (
                <div
                  key={t}
                  aria-hidden
                  className={cn("absolute inset-x-0 h-px", t === 0 ? "bg-foreground/25" : "bg-border")}
                  style={{ bottom: `${(t / max) * 100}%` }}
                />
              ))}
              <div className="absolute inset-0 flex items-end justify-between gap-[2px]">
                {data.map((d, i) => {
                  const isLatest = i === data.length - 1;
                  const show = active === i;
                  return (
                    <div
                      key={d.event}
                      className="group relative flex h-full flex-1 cursor-default items-end justify-center outline-none"
                      tabIndex={0}
                      aria-label={`Gameweek ${d.event}: ${formatNaira(d.revenueKobo)}`}
                      onMouseEnter={() => setActive(i)}
                      onMouseLeave={() => setActive(null)}
                      onFocus={() => setActive(i)}
                      onBlur={() => setActive(null)}
                    >
                      <div
                        className={cn(
                          "w-full max-w-6 rounded-t-[4px] transition-opacity",
                          active !== null && !show && "opacity-45",
                        )}
                        style={{ height: `${(d.revenueKobo / max) * 100}%`, background: "var(--chart-1)" }}
                      />
                      {show && (
                        <div
                          role="tooltip"
                          className={cn(
                            "pointer-events-none absolute z-10 -translate-y-2 rounded-lg bg-popover px-2.5 py-1.5 text-xs whitespace-nowrap text-popover-foreground shadow-lg ring-1 ring-foreground/10",
                            i > data.length - 4 ? "right-0" : i < 3 ? "left-0" : "left-1/2 -translate-x-1/2",
                          )}
                          style={{ bottom: `${(d.revenueKobo / max) * 100}%` }}
                        >
                          <p className="text-muted-foreground">Gameweek {d.event}</p>
                          <p className="font-semibold">{formatNaira(d.revenueKobo)}</p>
                        </div>
                      )}
                      {isLatest && !show && <span className="sr-only">Latest</span>}
                    </div>
                  );
                })}
              </div>
            </div>
            {/* x-axis */}
            <div className="mt-1.5 flex justify-between gap-[2px]">
              {data.map((d) => (
                <span key={d.event} className="flex-1 text-center text-[11px] text-muted-foreground tabular-nums">
                  {d.event}
                </span>
              ))}
            </div>
            <p className="mt-1 text-center text-[11px] text-muted-foreground">Gameweek</p>
          </div>
        </div>
      ) : (
        <div className="mt-4 max-h-72 overflow-auto rounded-lg ring-1 ring-foreground/8">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Gameweek</TableHead>
                <TableHead className="text-right">Revenue</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {[...data].reverse().map((d) => (
                <TableRow key={d.event}>
                  <TableCell>GW{d.event}</TableCell>
                  <TableCell className="text-right tabular-nums">{formatNaira(d.revenueKobo)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
      <p className="mt-3 text-xs text-muted-foreground">
        Latest: GW{latest.event}, {formatNaira(latest.revenueKobo)}
      </p>
    </div>
  );
}
