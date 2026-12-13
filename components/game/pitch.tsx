import { Jersey } from "@/components/brand/jersey";
import { CLUBS, playerById, type Position, type SquadPick } from "@/lib/demo/data";
import { cn } from "@/lib/utils";

const ORDER: Position[] = ["GK", "DEF", "MID", "FWD"];

function PitchPlayer({ pick, onBench = false }: { pick: SquadPick; onBench?: boolean }) {
  const p = playerById(pick.playerId);
  const pts = p.gwPts * (pick.captain ? 2 : 1);
  return (
    <div className="flex w-[4.25rem] flex-col items-center sm:w-24">
      <div className="relative">
        <Jersey kit={CLUBS[p.club].kit} className="size-12 sm:size-16" />
        {(pick.captain || pick.vice) && (
          <span
            className={cn(
              "absolute -top-0.5 -right-1 flex size-5 items-center justify-center rounded-full text-[10px] font-black shadow ring-2 ring-white",
              pick.captain ? "bg-orange text-orange-foreground" : "bg-ink text-ink-foreground",
            )}
            aria-label={pick.captain ? "Captain" : "Vice-captain"}
          >
            {pick.captain ? "C" : "V"}
          </span>
        )}
      </div>
      <div className="mt-1 w-full overflow-hidden rounded-md text-center shadow-sm">
        <p className="truncate bg-white px-1 py-0.5 text-[11px] font-semibold text-[#0a100c] sm:text-xs">{p.last}</p>
        <p className={cn("px-1 py-0.5 font-display text-[11px] font-bold sm:text-xs", onBench ? "bg-[#26332b] text-white/80" : "bg-[#0b2618] text-white")}>
          {pts} pts
        </p>
      </div>
    </div>
  );
}

/** The demo squad laid out on a pitch, starting XI by line, bench underneath. */
export function Pitch({ squad, className }: { squad: SquadPick[]; className?: string }) {
  const starters = squad.filter((p) => !p.bench);
  const bench = squad.filter((p) => p.bench);
  return (
    <div className={cn("overflow-hidden rounded-2xl ring-1 ring-foreground/8", className)}>
      <div className="bg-pitch relative isolate px-2 py-6 sm:py-8">
        {/* Pitch markings */}
        <div aria-hidden className="absolute inset-3 -z-10 rounded-sm border-2 border-white/20">
          <div className="absolute top-0 left-1/2 h-14 w-2/5 -translate-x-1/2 border-x-2 border-b-2 border-white/20" />
          <div className="absolute top-1/2 inset-x-0 h-0.5 bg-white/20" />
          <div className="absolute top-1/2 left-1/2 size-24 -translate-1/2 rounded-full border-2 border-white/20" />
        </div>
        <div className="flex flex-col gap-5 sm:gap-7">
          {ORDER.map((pos) => (
            <div key={pos} className="flex justify-center gap-1 sm:gap-4">
              {starters
                .filter((s) => playerById(s.playerId).pos === pos)
                .map((s) => (
                  <PitchPlayer key={s.playerId} pick={s} />
                ))}
            </div>
          ))}
        </div>
      </div>
      <div className="bg-muted px-3 py-3">
        <p className="mb-2 text-center text-xs font-medium tracking-wide text-muted-foreground uppercase">Bench</p>
        <div className="flex justify-center gap-1 sm:gap-4">
          {bench.map((s) => (
            <PitchPlayer key={s.playerId} pick={s} onBench />
          ))}
        </div>
      </div>
    </div>
  );
}
