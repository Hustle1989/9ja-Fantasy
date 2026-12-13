import { ArrowLeftIcon, BanIcon, CrownIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { WaveBackdrop } from "@/components/brand/wave-backdrop";
import { Leaderboard } from "@/components/game/leaderboard";
import { ROOM_THEME } from "@/components/game/room-theme";
import { StatusBadge } from "@/components/game/status-badge";
import { StatTile } from "@/components/stat-tile";
import { buttonVariants } from "@/components/ui/button";
import { contestResult, GW, type LeaderRow, roomBySlug, ROOMS } from "@/lib/demo/data";
import { formatNaira } from "@/lib/money";
import type { RoomSlug } from "@/lib/rooms";
import { cn } from "@/lib/utils";

type Params = Promise<{ slug: string; event: string }>;

export function generateStaticParams() {
  return ROOMS.flatMap((r) => [10, 11, 12, 13, 14, 15].map((e) => ({ slug: r.slug, event: String(e) })));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug, event } = await params;
  const room = roomBySlug(slug);
  return { title: room ? `${room.name} · Gameweek ${event}` : "Results" };
}

function PodiumStep({ row, place }: { row?: LeaderRow; place: 1 | 2 | 3 }) {
  if (!row) return <div />;
  return (
    <div className={cn("flex flex-col items-center text-center", place === 1 ? "order-2" : place === 2 ? "order-1" : "order-3")}>
      {place === 1 && <CrownIcon className="mb-1 size-6 text-[#ff9558]" />}
      <p className="line-clamp-1 max-w-full px-1 font-display text-sm font-bold sm:text-base">{row.team}</p>
      <p className="mb-2 line-clamp-1 text-xs text-white/65">{row.manager}</p>
      <div
        className={cn(
          "flex w-full flex-col items-center justify-start rounded-t-2xl pt-3",
          place === 1 && "h-36 bg-orange text-orange-foreground",
          place === 2 && "h-24 bg-white/12 ring-1 ring-white/15",
          place === 3 && "h-20 bg-white/12 ring-1 ring-white/15",
        )}
      >
        <span className="font-display text-3xl font-black">{place}</span>
        <span className="font-display text-sm font-bold">{row.points} pts</span>
        {row.prizeKobo > 0 && <span className={cn("text-xs", place === 1 ? "opacity-80" : "text-white/70")}>{formatNaira(row.prizeKobo)}</span>}
      </div>
    </div>
  );
}

export default async function ContestResultPage({ params }: { params: Params }) {
  const { slug, event: eventParam } = await params;
  const room = roomBySlug(slug);
  const event = Number(eventParam);
  if (!room || !Number.isInteger(event)) notFound();
  if (event === GW.next.event) redirect(`/rooms/${slug}`);
  const result = contestResult(slug as RoomSlug, event, 30);
  if (!result) notFound();

  const [first, second, third] = result.board.rows;
  const isLive = result.status === "live";

  return (
    <div className="space-y-8">
      <Link href={`/rooms/${slug}`} className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground">
        <ArrowLeftIcon className="size-4" /> {room.name} room
      </Link>

      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-display text-3xl font-extrabold tracking-tight">
          {room.name} · Gameweek {event}
        </h1>
        <StatusBadge status={result.status} label={isLive ? "Live estimate" : undefined} />
      </div>

      {result.status === "cancelled" ? (
        <div className="flex flex-col items-center gap-3 rounded-3xl bg-card px-6 py-16 text-center ring-1 ring-foreground/8">
          <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <BanIcon className="size-6" />
          </span>
          <h2 className="font-display text-xl font-bold">This contest was cancelled</h2>
          <p className="max-w-md text-muted-foreground">
            Only {result.entrants} managers joined before the deadline, under the minimum of 3. Every entry fee went
            back to its owner&apos;s wallet.
          </p>
          <Link href={`/rooms/${slug}`} className={cn(buttonVariants(), "mt-2 h-10 rounded-full px-5")}>
            Join {GW.next.name}
          </Link>
        </div>
      ) : (
        <>
          <section
            className="relative isolate overflow-hidden rounded-3xl px-4 pt-8 text-white sm:px-10"
            style={{ backgroundImage: ROOM_THEME[room.slug].cover }}
          >
            <WaveBackdrop seed={event} opacity={0.15} />
            <div className="absolute inset-0 -z-10 bg-black/25" />
            <div className="mx-auto grid max-w-xl grid-cols-3 items-end gap-2 sm:gap-4">
              <PodiumStep row={first} place={1} />
              <PodiumStep row={second} place={2} />
              <PodiumStep row={third} place={3} />
            </div>
          </section>

          <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatTile label="Managers" value={result.entrants.toLocaleString("en-NG")} />
            <StatTile label="Prize pool" value={formatNaira(result.prizePoolKobo)} hint="40% of entry fees" />
            <StatTile label="Winners" value={`Top ${result.winners}`} hint={`${formatNaira(result.perWinnerKobo)} each`} />
            <StatTile
              label="Your finish"
              value={result.myRank ? `#${result.myRank.toLocaleString("en-NG")}` : "–"}
              hint={
                result.myRank
                  ? result.myPrizeKobo > 0
                    ? <span className="font-semibold text-primary">Won {formatNaira(result.myPrizeKobo)}</span>
                    : `${result.myPoints} pts`
                  : "You didn't enter"
              }
            />
          </section>

          <Leaderboard rows={result.board.rows} me={result.board.me} winners={result.winners} live={isLive} />
          {isLive && (
            <p className="text-sm text-muted-foreground">
              Live points are an estimate without auto-subs. Prizes are paid on official FPL points once the gameweek is confirmed.
            </p>
          )}
        </>
      )}
    </div>
  );
}
