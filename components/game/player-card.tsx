import { Jersey } from "@/components/brand/jersey";
import { WaveBackdrop } from "@/components/brand/wave-backdrop";
import { clubOf, POSITION_NAME, type Player } from "@/lib/demo/data";
import { cn } from "@/lib/utils";

/**
 * A player in the style of a gameweek stat card: kit on a brand gradient, name with a
 * light first name and bold surname, then a dark band and a bright band of stats.
 */
export function PlayerCard({
  player,
  bandLabel = "GW points",
  bandValue,
  highlightLabel = "Owned by",
  highlightValue,
  className,
  index = 0,
}: {
  player: Player;
  bandLabel?: string;
  bandValue?: string;
  highlightLabel?: string;
  highlightValue?: string;
  className?: string;
  index?: number;
}) {
  const club = clubOf(player.club);
  return (
    <article className={cn("overflow-hidden rounded-2xl bg-card text-card-foreground shadow-sm ring-1 ring-foreground/8", className)}>
      <div className="bg-brand relative isolate flex h-40 items-end justify-center overflow-hidden">
        <WaveBackdrop seed={index + 2} opacity={0.18} />
        <span className="absolute top-3 left-3 rounded-full bg-white px-2 py-0.5 text-[11px] font-bold text-[#0a100c] shadow-sm">
          {club.short}
        </span>
        <Jersey kit={club.kit} className="relative -mb-3 h-36 w-36" />
      </div>
      <div className="px-4 pt-3 pb-3">
        <p className="font-display text-lg leading-tight">
          <span className="font-normal">{player.first} </span>
          <span className="font-extrabold">{player.last}</span>
        </p>
        <p className="mt-0.5 text-sm text-muted-foreground">
          £{player.price.toFixed(1)}m • {POSITION_NAME[player.pos]}
        </p>
      </div>
      <div className="flex items-center justify-between bg-ink px-4 py-2.5 text-ink-foreground">
        <span className="text-sm text-ink-muted">{bandLabel}</span>
        <span className="font-display text-lg font-bold">{bandValue ?? `${player.gwPts} pts`}</span>
      </div>
      <div className="bg-highlight flex items-center justify-between px-4 py-2.5">
        <span className="text-sm font-medium">{highlightLabel}</span>
        <span className="font-display font-bold">{highlightValue ?? `${player.ownedBy}%`}</span>
      </div>
    </article>
  );
}
