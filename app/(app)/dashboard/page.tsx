import { ArrowRightIcon, BadgeCheckIcon, ChevronRightIcon, CrownIcon, TrophyIcon, WalletIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { GlowBlobs, WaveBackdrop } from "@/components/brand/wave-backdrop";
import { DeadlineCountdown } from "@/components/game/deadline";
import { ROOM_THEME } from "@/components/game/room-theme";
import { StatusBadge } from "@/components/game/status-badge";
import { SectionTitle } from "@/components/page-header";
import { StatTile } from "@/components/stat-tile";
import { buttonVariants } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { TxnRow } from "@/components/wallet/txn-row";
import { DEMO_USER, GW, MY_ENTRIES, prizeInfo, roomBySlug, ROOMS, squadPoints, TRANSACTIONS } from "@/lib/demo/data";
import { formatNaira } from "@/lib/money";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Dashboard" };

function ordinal(n: number) {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return `${n.toLocaleString("en-NG")}${s[(v - 20) % 10] || s[v] || s[0]}`;
}

function RoomDot({ slug, className }: { slug: keyof typeof ROOM_THEME; className?: string }) {
  return <span className={cn("block size-10 shrink-0 rounded-xl", className)} style={{ backgroundImage: ROOM_THEME[slug].cover }} />;
}

export default function DashboardPage() {
  const live = MY_ENTRIES.filter((e) => e.status === "live");
  const settled = MY_ENTRIES.filter((e) => e.status === "settled" || e.status === "cancelled");
  const notJoined = ROOMS.filter((r) => !r.next.joined);
  const points = squadPoints();

  return (
    <div className="space-y-8">
      {/* Hero: this gameweek's live points is the one big number on the page */}
      <section className="bg-brand relative isolate overflow-hidden rounded-3xl p-5 text-white sm:p-7">
        <GlowBlobs />
        <WaveBackdrop lines={18} opacity={0.13} />
        <div className="relative grid grid-cols-1 gap-6 md:grid-cols-[1fr_auto] md:items-end">
          <div className="space-y-4">
            <div>
              <p className="text-sm text-white/70">Welcome back</p>
              <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">{DEMO_USER.firstName}</h1>
              <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-white/80">
                <BadgeCheckIcon className="size-4 text-[#34b874]" /> {DEMO_USER.teamName} · FPL {DEMO_USER.teamId}
              </p>
            </div>
            <div className="max-w-sm space-y-1.5">
              <div className="flex justify-between text-xs text-white/70">
                <span>{GW.live.name}</span>
                <span>
                  {GW.live.matchesPlayed} of {GW.live.matchesTotal} matches played
                </span>
              </div>
              <Progress value={GW.live.progress * 100} className="[&_[data-slot=progress-indicator]]:bg-[#34b874] [&_[data-slot=progress-track]]:bg-white/15" />
            </div>
          </div>
          <div className="flex items-end gap-6">
            <div>
              <p className="text-sm text-white/70">Live points</p>
              <p className="font-display text-7xl leading-none font-black tracking-tight">{points}</p>
            </div>
            <Link href="/my-team" className={cn(buttonVariants(), "mb-1 h-10 rounded-full bg-white px-4 font-semibold text-[#0a100c] hover:bg-white/90")}>
              My team <ArrowRightIcon />
            </Link>
          </div>
        </div>
      </section>

      {/* Stat tiles */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile
          label="Wallet balance"
          value={formatNaira(DEMO_USER.balanceKobo)}
          icon={<WalletIcon />}
          hint={
            <Link href="/wallet" className="font-medium text-primary hover:underline">
              Top up
            </Link>
          }
        />
        <StatTile
          label="Total winnings"
          value={formatNaira(DEMO_USER.winningsKobo)}
          icon={<TrophyIcon />}
          delta={{ value: formatNaira(36_080_00), direction: "up" }}
          deltaLabel="in GW14"
          trend={[0, 0, 0, 0, 0, 14_680, 14_680, 14_680, 14_680, 14_680, 14_680, 14_680, 42_440, 78_520]}
        />
        <StatTile label="Rooms entered" value={DEMO_USER.entries} hint={`${DEMO_USER.wins} prize finishes this season`} />
        <StatTile label="Best finish" value="1st" icon={<CrownIcon />} hint="Rookie · GW13, of 1,388" />
      </section>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-8">
          {/* Live entries */}
          <section>
            <SectionTitle action={<StatusBadge status="live" label={`${GW.live.name} live`} />}>Your live rooms</SectionTitle>
            <div className="divide-y overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/8">
              {live.map((e) => {
                const room = roomBySlug(e.slug)!;
                const { winners, perWinnerKobo } = prizeInfo(room.feeKobo, e.entrants);
                const inPrizes = e.rank !== null && e.rank <= winners;
                return (
                  <Link key={e.slug} href={`/rooms/${e.slug}/gw/${e.event}`} className="flex items-center gap-3 px-4 py-3.5 transition hover:bg-muted/50">
                    <RoomDot slug={e.slug} />
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold">{room.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {ordinal(e.rank!)} of {e.entrants.toLocaleString("en-NG")}
                        {inPrizes ? (
                          <span className="font-semibold text-primary"> · on course for {formatNaira(perWinnerKobo)}</span>
                        ) : (
                          <span> · top {winners} win</span>
                        )}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-display text-xl font-bold tabular-nums">{e.points}</p>
                      <p className="text-xs text-muted-foreground">pts</p>
                    </div>
                    <ChevronRightIcon className="size-4 text-muted-foreground" />
                  </Link>
                );
              })}
            </div>
          </section>

          {/* Next gameweek */}
          <section>
            <SectionTitle
              action={
                <Link href="/rooms" className="text-sm font-medium text-primary hover:underline">
                  All rooms
                </Link>
              }
            >
              {GW.next.name}
            </SectionTitle>
            <div className="grid gap-3 sm:grid-cols-2">
              {ROOMS.filter((r) => r.next.joined).map((r) => (
                <div key={r.slug} className="flex items-center gap-3 rounded-2xl bg-card p-3.5 ring-1 ring-foreground/8">
                  <RoomDot slug={r.slug} />
                  <div className="flex-1">
                    <p className="font-semibold">{r.name}</p>
                    <p className="text-sm text-muted-foreground">{r.next.entrants.toLocaleString("en-NG")} managers</p>
                  </div>
                  <StatusBadge status="approved" label="You're in" />
                </div>
              ))}
              {notJoined.map((r) => (
                <Link
                  key={r.slug}
                  href={`/rooms/${r.slug}`}
                  className="flex items-center gap-3 rounded-2xl border border-dashed p-3.5 transition hover:border-primary/50 hover:bg-primary/5"
                >
                  <RoomDot slug={r.slug} className="opacity-60" />
                  <div className="flex-1">
                    <p className="font-semibold">{r.name}</p>
                    <p className="text-sm text-muted-foreground">{formatNaira(r.feeKobo)} entry</p>
                  </div>
                  <span className="rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground">Join</span>
                </Link>
              ))}
            </div>
          </section>
        </div>

        <div className="space-y-8">
          <section className="rounded-2xl bg-ink p-5 text-ink-foreground">
            <p className="text-sm text-ink-muted">{GW.next.name} deadline</p>
            <DeadlineCountdown onDark className="mt-3" />
            <p className="mt-3 text-xs text-ink-muted">Make your FPL transfers and join rooms before then.</p>
          </section>

          <section>
            <SectionTitle>Recent results</SectionTitle>
            <ul className="divide-y overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/8">
              {settled.map((e) => {
                const room = roomBySlug(e.slug)!;
                return (
                  <li key={`${e.slug}-${e.event}`}>
                    <Link href={`/rooms/${e.slug}/gw/${e.event}`} className="flex items-center gap-3 px-4 py-3 hover:bg-muted/50">
                      <div className="min-w-0 flex-1">
                        <p className="font-medium">
                          {room.name} · GW{e.event}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {e.status === "cancelled" ? "Refunded, under 3 managers" : `${ordinal(e.rank!)} of ${e.entrants.toLocaleString("en-NG")} · ${e.points} pts`}
                        </p>
                      </div>
                      {e.status === "cancelled" ? (
                        <StatusBadge status="cancelled" />
                      ) : e.prizeKobo > 0 ? (
                        <span className="font-display font-bold text-primary">+{formatNaira(e.prizeKobo)}</span>
                      ) : (
                        <span className="text-sm text-muted-foreground">No prize</span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>

          <section>
            <SectionTitle
              action={
                <Link href="/wallet" className="text-sm font-medium text-primary hover:underline">
                  Wallet
                </Link>
              }
            >
              Wallet activity
            </SectionTitle>
            <ul className="divide-y overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/8">
              {TRANSACTIONS.slice(0, 4).map((t) => (
                <TxnRow key={t.id} txn={t} compact />
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
