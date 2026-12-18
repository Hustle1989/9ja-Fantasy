import { ArrowLeftIcon, ChevronRightIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DeadlineText } from "@/components/game/deadline";
import { JoinPanel } from "@/components/game/join-panel";
import { Leaderboard } from "@/components/game/leaderboard";
import { RoomCover } from "@/components/game/room-card";
import { StatusBadge } from "@/components/game/status-badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { prizeInfo, roomBySlug } from "@/lib/demo/data";
import { formatNaira } from "@/lib/money";
import { gameweekLabels, getPreview } from "@/lib/preview";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const room = roomBySlug((await params).slug);
  return { title: room ? `${room.name} room` : "Room" };
}

export default async function RoomPage({ params }: { params: Promise<{ slug: string }> }) {
  const { gw, viewer, world } = await getPreview();
  const room = world.room((await params).slug);
  if (!room) notFound();
  const labels = gameweekLabels(gw, world);

  const next = prizeInfo(room.feeKobo, room.next.entrants);
  const live = prizeInfo(room.feeKobo, room.live.entrants);
  const board = world.leaderboard(room.slug, world.live.event, room.live.entrants, room.live.myRank, room.live.myPoints, 15);
  const past = world.pastResults(room.slug);

  return (
    <div className="space-y-8">
      <Link href="/rooms" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground">
        <ArrowLeftIcon className="size-4" /> All rooms
      </Link>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="overflow-hidden rounded-3xl bg-card ring-1 ring-foreground/8">
          <RoomCover room={room} event={world.next.event} size="lg" joined={room.next.joined} />
          <div className="space-y-5 p-5 sm:p-6">
            <div>
              <h1 className="font-display text-3xl tracking-tight">
                <span className="font-normal text-muted-foreground">The </span>
                <span className="font-black">{room.name}</span>
                <span className="font-normal text-muted-foreground"> room</span>
              </h1>
              <p className="mt-1 text-muted-foreground">{room.tagline}</p>
            </div>
            <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {[
                ["Entry", formatNaira(room.feeKobo)],
                ["Managers", room.next.entrants.toLocaleString("en-NG")],
                ["Prize pool", formatNaira(next.prizePoolKobo)],
                ["Each winner", formatNaira(next.perWinnerKobo)],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="text-sm text-muted-foreground">{k}</dt>
                  <dd className="font-display text-xl font-bold">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="flex items-center justify-between bg-ink px-5 py-3 text-ink-foreground sm:px-6">
            <span className="text-sm text-ink-muted">Winners</span>
            <span className="font-display font-bold">
              Top {next.winners} of {room.next.entrants.toLocaleString("en-NG")}
            </span>
          </div>
          <div className="bg-highlight flex flex-wrap items-center justify-between gap-2 px-5 py-3 sm:px-6">
            <span className="text-sm font-medium">Entries close</span>
            <DeadlineText deadline={labels.nextDeadline} withRelative={false} className="font-display font-bold" />
          </div>
        </div>
        <JoinPanel
          roomName={room.name}
          feeKobo={room.feeKobo}
          joined={room.next.joined}
          eventName={world.next.name}
          deadline={labels.nextDeadline}
          teamName={viewer.teamName}
          balanceKobo={world.stats.balanceKobo}
        />
      </section>

      <Tabs defaultValue="live" className="gap-4">
        <TabsList className="h-10! rounded-xl">
          <TabsTrigger value="live" className="rounded-lg px-3">
            {world.live.name}
          </TabsTrigger>
          <TabsTrigger value="past" className="rounded-lg px-3">
            Past results
          </TabsTrigger>
          <TabsTrigger value="rules" className="rounded-lg px-3">
            Rules
          </TabsTrigger>
        </TabsList>

        <TabsContent value="live" className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-muted-foreground">
              {room.live.entrants.toLocaleString("en-NG")} managers · {formatNaira(live.prizePoolKobo)} pool · top {live.winners} paid{" "}
              {formatNaira(live.perWinnerKobo)} each
            </p>
            <StatusBadge status={labels.roomStatus} label={labels.roomStatusLabel} />
          </div>
          <Leaderboard rows={board.rows} me={board.me} winners={live.winners} live={!world.live.final} />
          <Link href={`/rooms/${room.slug}/gw/${world.live.event}`} className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline">
            Full table <ChevronRightIcon className="size-4" />
          </Link>
        </TabsContent>

        <TabsContent value="past">
          <ul className="divide-y overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/8">
            {past.map((r) => (
              <li key={r.event}>
                <Link href={`/rooms/${room.slug}/gw/${r.event}`} className="flex items-center gap-4 px-4 py-3.5 hover:bg-muted/50">
                  <span className="w-14 font-display font-bold">GW{r.event}</span>
                  <div className="min-w-0 flex-1">
                    {r.status === "cancelled" ? (
                      <p className="text-sm text-muted-foreground">Cancelled with {r.entrants} managers, everyone refunded</p>
                    ) : (
                      <>
                        <p className="truncate font-medium">
                          Won by {r.winnerTeam} · {r.winnerPoints} pts
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {r.entrants.toLocaleString("en-NG")} managers
                          {r.myRank ? ` · you finished #${r.myRank}` : ""}
                        </p>
                      </>
                    )}
                  </div>
                  {r.status === "cancelled" ? (
                    <StatusBadge status="cancelled" />
                  ) : r.myPrizeKobo > 0 ? (
                    <span className="font-display font-bold text-primary">+{formatNaira(r.myPrizeKobo)}</span>
                  ) : (
                    <StatusBadge status="settled" />
                  )}
                  <ChevronRightIcon className="size-4 text-muted-foreground" />
                </Link>
              </li>
            ))}
          </ul>
        </TabsContent>

        <TabsContent value="rules">
          <ul className="space-y-2 rounded-2xl bg-card p-5 text-sm ring-1 ring-foreground/8 [&>li]:flex [&>li]:gap-2 [&>li]:before:text-primary [&>li]:before:content-['•']">
            <li>Entry is {formatNaira(room.feeKobo)} from your wallet. One entry per manager per gameweek.</li>
            <li>40% of entry fees make the prize pool. The top 30% of managers, at most 10, share it equally.</li>
            <li>Scores are official FPL gameweek points minus transfer hits, settled after FPL confirms them.</li>
            <li>Fewer than 3 managers at the deadline cancels the room and refunds every entry.</li>
            <li>Managers tied at the prize line share the places they cover.</li>
          </ul>
        </TabsContent>
      </Tabs>
    </div>
  );
}
