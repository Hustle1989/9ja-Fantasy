import { ArrowRightIcon, BadgeCheckIcon, ChevronRightIcon, CircleAlertIcon, CrownIcon, LinkIcon, TrophyIcon, WalletIcon } from "lucide-react";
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
import { DEMO_USER, prizeInfo, roomBySlug } from "@/lib/demo/data";
import { formatNaira } from "@/lib/money";
import { gameweekLabels, getPreview } from "@/lib/preview";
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

const PROBLEM: Record<string, string> = {
  "not-found": "FPL can't find your linked team any more. Link it again to see your real points.",
  "no-picks": "Your FPL team has no picks for this gameweek yet, so these are sample points.",
  unavailable: "FPL isn't answering right now, so these are sample points. They'll update when it's back.",
};

export default async function DashboardPage() {
  const { gw, viewer, world } = await getPreview();
  const labels = gameweekLabels(gw, world);
  const current = world.entries.filter((e) => e.event === world.live.event);
  const settled = world.entries.filter((e) => e.event < world.live.event && (e.status === "settled" || e.status === "cancelled"));
  const notJoined = world.rooms.filter((r) => !r.next.joined);
  const points = viewer.points;
  const final = world.live.final;
  const matches = labels.matches;
  const progress = matches && matches.total > 0 ? (matches.played / matches.total) * 100 : 0;
  const { stats } = world;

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
              {viewer.linked ? (
                <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-white/80">
                  {viewer.verified ? (
                    <BadgeCheckIcon className="size-4 text-[#34b874]" aria-label="Verified" />
                  ) : (
                    <CircleAlertIcon className="size-4 text-[#ff9558]" aria-label="Not verified" />
                  )}
                  {viewer.teamName} · FPL {viewer.teamId}
                </p>
              ) : (
                <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-white/80">
                  <span>{viewer.teamName} · sample team</span>
                  <Link href="/onboarding/fpl" className="inline-flex items-center gap-1 font-semibold text-[#ff9558] hover:underline">
                    <LinkIcon className="size-3.5" /> Link your FPL team
                  </Link>
                </p>
              )}
            </div>
            <div className="max-w-sm space-y-1.5">
              <div className="flex justify-between gap-3 text-xs text-white/70">
                <span>{labels.liveName}</span>
                <span>
                  {matches
                    ? `${matches.played} of ${matches.total} matches played${labels.phase === "final" ? " · scores confirmed" : labels.phase === "provisional" ? " · FPL checking scores" : ""}`
                    : "Fixtures unavailable"}
                </span>
              </div>
              <Progress value={progress} className="[&_[data-slot=progress-indicator]]:bg-[#34b874] [&_[data-slot=progress-track]]:bg-white/15" />
              {gw.current?.average ? (
                <p className="text-xs text-white/60">
                  FPL average {gw.current.average}
                  {gw.current.highest ? ` · highest ${gw.current.highest}` : ""}
                </p>
              ) : null}
            </div>
          </div>
          <div className="flex items-end gap-6">
            <div>
              <p className="text-sm text-white/70">{labels.phase === "live" ? "Live points" : `${labels.liveName} points`}</p>
              <p className="font-display text-7xl leading-none font-black tracking-tight">{points}</p>
            </div>
            <Link href="/my-team" className={cn(buttonVariants(), "mb-1 h-10 rounded-full bg-white px-4 font-semibold text-[#0a100c] hover:bg-white/90")}>
              My team <ArrowRightIcon />
            </Link>
          </div>
        </div>
      </section>

      {viewer.problem && (
        <p className="flex items-start gap-2 rounded-2xl bg-warning/10 px-4 py-3 text-sm">
          <CircleAlertIcon className="mt-0.5 size-4 shrink-0 text-orange-text" /> {PROBLEM[viewer.problem]}
        </p>
      )}

      {/* Stat tiles */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile
          label="Wallet balance"
          value={formatNaira(stats.balanceKobo)}
          icon={<WalletIcon />}
          hint={
            <Link href="/wallet" className="font-medium text-primary hover:underline">
              Top up
            </Link>
          }
        />
        <StatTile
          label="Total winnings"
          value={formatNaira(stats.winningsKobo)}
          icon={<TrophyIcon />}
          delta={stats.lastPrize ? { value: formatNaira(stats.lastPrize.kobo), direction: "up" } : undefined}
          deltaLabel={stats.lastPrize ? `in GW${stats.lastPrize.event}` : undefined}
          trend={stats.winningsTrend}
        />
        <StatTile label="Rooms entered" value={stats.entries} hint={`${stats.wins} prize finishes this season`} />
        <StatTile label="Best finish" value={stats.bestFinish.place} icon={<CrownIcon />} hint={stats.bestFinish.detail} />
      </section>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-8">
          {/* Live entries */}
          <section>
            <SectionTitle action={<StatusBadge status={labels.roomStatus} label={labels.chip} />}>
              {final ? `Your ${labels.liveName} results` : "Your live rooms"}
            </SectionTitle>
            <div className="divide-y overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/8">
              {current.map((e) => {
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
                          <span className="font-semibold text-primary">
                            {" "}
                            · {final ? "won" : "on course for"} {formatNaira(perWinnerKobo)}
                          </span>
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
              {world.next.name}
            </SectionTitle>
            <div className="grid gap-3 sm:grid-cols-2">
              {world.rooms.filter((r) => r.next.joined).map((r) => (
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
            <p className="text-sm text-ink-muted">{world.next.name} deadline</p>
            <DeadlineCountdown deadline={labels.nextDeadline} onDark className="mt-3" />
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
              {world.transactions.slice(0, 4).map((t) => (
                <TxnRow key={t.id} txn={t} compact />
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
