import { ChevronRightIcon, ClockIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { DeadlineText } from "@/components/game/deadline";
import { RoomCard } from "@/components/game/room-card";
import { ROOM_THEME } from "@/components/game/room-theme";
import { StatusBadge } from "@/components/game/status-badge";
import { PageHeader, SectionTitle } from "@/components/page-header";
import { GW, prizeInfo, ROOMS } from "@/lib/demo/data";
import { formatNaira } from "@/lib/money";

export const metadata: Metadata = { title: "Rooms" };

export default function RoomsPage() {
  return (
    <div className="space-y-10">
      <PageHeader
        eyebrow={`${GW.next.name} · entries open`}
        title="Rooms"
        description="One FPL team, five stakes. Join as many rooms as you like before the deadline."
        actions={
          <span className="inline-flex items-center gap-2 rounded-full bg-card px-3 py-1.5 text-sm ring-1 ring-foreground/8">
            <ClockIcon className="size-4 text-orange-text" />
            <DeadlineText />
          </span>
        }
      />

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {ROOMS.map((r) => (
          <RoomCard key={r.slug} room={r} />
        ))}
      </div>

      <section>
        <SectionTitle action={<StatusBadge status="live" />}>{GW.live.name}, in play</SectionTitle>
        <div className="divide-y overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/8">
          {ROOMS.map((r) => {
            const p = prizeInfo(r.feeKobo, r.live.entrants);
            return (
              <Link key={r.slug} href={`/rooms/${r.slug}/gw/${GW.live.event}`} className="flex items-center gap-4 px-4 py-3.5 transition hover:bg-muted/50">
                <span className="size-10 shrink-0 rounded-xl" style={{ backgroundImage: ROOM_THEME[r.slug].cover }} />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{r.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {r.live.entrants.toLocaleString("en-NG")} managers · {formatNaira(p.prizePoolKobo)} pool
                  </p>
                </div>
                <div className="hidden text-right sm:block">
                  {r.live.myRank ? (
                    <>
                      <p className="font-display font-bold">#{r.live.myRank}</p>
                      <p className="text-xs text-muted-foreground">your rank</p>
                    </>
                  ) : (
                    <p className="text-sm text-muted-foreground">Not entered</p>
                  )}
                </div>
                <ChevronRightIcon className="size-4 text-muted-foreground" />
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
