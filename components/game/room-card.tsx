import { CheckIcon, UsersIcon } from "lucide-react";
import Link from "next/link";
import { WaveBackdrop } from "@/components/brand/wave-backdrop";
import { ROOM_THEME } from "@/components/game/room-theme";
import { type DemoRoom, prizeInfo } from "@/lib/demo/data";
import { formatNaira } from "@/lib/money";
import { cn } from "@/lib/utils";

export function LevelPips({ level, className }: { level: number; className?: string }) {
  return (
    <span className={cn("flex items-end gap-0.5", className)} role="img" aria-label={`Level ${level} of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span
          key={n}
          className={cn("w-1 rounded-full", n <= level ? "bg-white" : "bg-white/30")}
          style={{ height: 4 + n * 2.5 }}
        />
      ))}
    </span>
  );
}

/** The room cover on its own: gradient, waves, fee. Used at the top of cards and room pages. */
export function RoomCover({
  room,
  event,
  className,
  size = "md",
  joined = false,
}: {
  room: DemoRoom;
  /** The gameweek this room is taking entries for. */
  event: number;
  className?: string;
  size?: "md" | "lg";
  joined?: boolean;
}) {
  const theme = ROOM_THEME[room.slug];
  return (
    <div
      className={cn("relative isolate overflow-hidden text-white", size === "lg" ? "h-52 sm:h-60" : "h-36", className)}
      style={{ backgroundImage: theme.cover }}
    >
      <WaveBackdrop seed={theme.level} opacity={0.2} />
      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/35 to-transparent" />
      <div className="relative flex h-full flex-col justify-between p-4">
        <div className="flex items-start justify-between">
          <span className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center rounded-full bg-white px-2.5 py-1 text-[11px] font-bold tracking-wide text-[#0a100c] uppercase shadow-sm">
              GW{event}
            </span>
            {joined && (
              <span className="inline-flex items-center gap-1 rounded-full bg-black/35 px-2 py-1 text-[11px] font-semibold text-white ring-1 ring-white/25 backdrop-blur-sm">
                <CheckIcon className="size-3" /> You&apos;re in
              </span>
            )}
          </span>
          <LevelPips level={theme.level} />
        </div>
        <div>
          <p className="text-xs font-medium tracking-wider text-white/80 uppercase">Entry</p>
          <p className={cn("font-display leading-none font-black tracking-tight", size === "lg" ? "text-6xl" : "text-4xl")}>
            {formatNaira(room.feeKobo)}
          </p>
        </div>
      </div>
    </div>
  );
}

export function RoomCard({ room, event, className }: { room: DemoRoom; event: number; className?: string }) {
  const { prizePoolKobo, winners, perWinnerKobo } = prizeInfo(room.feeKobo, room.next.entrants);
  return (
    <Link
      href={`/rooms/${room.slug}`}
      className={cn(
        "group block overflow-hidden rounded-2xl bg-card text-card-foreground shadow-sm ring-1 ring-foreground/8 transition duration-200 outline-none hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/10 focus-visible:ring-3 focus-visible:ring-ring/60",
        className,
      )}
    >
      <RoomCover room={room} event={event} joined={room.next.joined} />
      <div className="px-4 pt-3 pb-3.5">
        <p className="truncate font-display text-xl leading-tight">
          <span className="font-normal text-muted-foreground">The </span>
          <span className="font-extrabold">{room.name}</span>
          <span className="font-normal text-muted-foreground"> room</span>
        </p>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
          <UsersIcon className="size-3.5" />
          {room.next.entrants.toLocaleString("en-NG")} managers so far
        </p>
      </div>
      <div className="flex items-center justify-between bg-ink px-4 py-2.5 text-ink-foreground">
        <span className="text-sm whitespace-nowrap text-ink-muted">Prize pool</span>
        <span className="font-display text-lg font-bold whitespace-nowrap">{formatNaira(prizePoolKobo)}</span>
      </div>
      <div className="bg-highlight flex items-center justify-between px-4 py-2.5">
        <span className="text-sm font-medium whitespace-nowrap">Top {winners} win</span>
        <span className="font-display font-bold whitespace-nowrap">{formatNaira(perWinnerKobo)} each</span>
      </div>
    </Link>
  );
}
