import { BadgeCheckIcon, ExternalLinkIcon, RefreshCwIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Jersey } from "@/components/brand/jersey";
import { Pitch } from "@/components/game/pitch";
import { StatusBadge } from "@/components/game/status-badge";
import { PageHeader, SectionTitle } from "@/components/page-header";
import { StatTile } from "@/components/stat-tile";
import { buttonVariants } from "@/components/ui/button";
import { CLUBS, DEMO_USER, GW, MY_ENTRIES, MY_SQUAD, playerById, roomBySlug, squadPoints } from "@/lib/demo/data";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "My team" };

export default function MyTeamPage() {
  const captain = playerById(MY_SQUAD.find((p) => p.captain)!.playerId);
  const value = MY_SQUAD.reduce((s, p) => s + playerById(p.playerId).price, 0);
  const live = MY_ENTRIES.filter((e) => e.status === "live");
  const starters = MY_SQUAD.filter((p) => !p.bench).map((p) => ({ ...p, player: playerById(p.playerId) }));
  const best = [...starters].sort((a, b) => b.player.gwPts * (b.captain ? 2 : 1) - a.player.gwPts * (a.captain ? 2 : 1)).slice(0, 3);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={
          <span className="inline-flex items-center gap-1.5">
            <BadgeCheckIcon className="size-4" /> Verified FPL team
          </span>
        }
        title={DEMO_USER.teamName}
        description={`FPL team ${DEMO_USER.teamId} · managed by ${DEMO_USER.name}`}
        actions={
          <>
            <a
              href={`https://fantasy.premierleague.com/entry/${DEMO_USER.teamId}/event/${GW.live.event}`}
              target="_blank"
              rel="noreferrer"
              className={cn(buttonVariants({ variant: "outline" }), "h-9 rounded-full px-3.5")}
            >
              Open on FPL <ExternalLinkIcon />
            </a>
            <Link href="/onboarding/fpl" className={cn(buttonVariants({ variant: "ghost" }), "h-9 rounded-full px-3.5")}>
              <RefreshCwIcon /> Change team
            </Link>
          </>
        }
      />

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile label={`${GW.live.name} points`} value={squadPoints()} hint={<StatusBadge status="live" label="Live" />} />
        <StatTile label="Overall FPL rank" value={DEMO_USER.overallRank.toLocaleString("en-NG")} delta={{ value: "21,480", direction: "up" }} deltaLabel="since GW14" />
        <StatTile label="Squad value" value={`£${value.toFixed(1)}m`} hint="£0.4m in the bank" />
        <StatTile label="Captain" value={captain.last} hint={`${captain.gwPts * 2} pts so far (×2)`} />
      </section>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.5fr_1fr]">
        <section>
          <SectionTitle action={<span className="text-sm text-muted-foreground">Synced from FPL at the deadline</span>}>
            {GW.live.name} team
          </SectionTitle>
          <Pitch squad={MY_SQUAD} />
        </section>

        <div className="space-y-8">
          <section>
            <SectionTitle>Playing in</SectionTitle>
            <ul className="divide-y overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/8">
              {live.map((e) => (
                <li key={e.slug}>
                  <Link href={`/rooms/${e.slug}/gw/${e.event}`} className="flex items-center justify-between px-4 py-3 hover:bg-muted/50">
                    <span className="font-medium">{roomBySlug(e.slug)!.name}</span>
                    <span className="text-sm text-muted-foreground">
                      #{e.rank} of {e.entrants.toLocaleString("en-NG")}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <SectionTitle>Top scorers in your team</SectionTitle>
            <ul className="space-y-2">
              {best.map(({ player, captain: isC, playerId }) => (
                <li key={playerId} className="flex items-center gap-3 overflow-hidden rounded-2xl bg-card pr-4 ring-1 ring-foreground/8">
                  <span className="bg-brand flex h-14 w-14 items-end justify-center">
                    <Jersey kit={CLUBS[player.club].kit} className="-mb-1 size-12" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate">
                      <span className="font-normal">{player.first} </span>
                      <span className="font-bold">{player.last}</span>
                      {isC && <span className="ml-1.5 rounded-full bg-orange px-1.5 text-[10px] font-black text-orange-foreground">C</span>}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {CLUBS[player.club].name} · £{player.price.toFixed(1)}m
                    </p>
                  </div>
                  <span className="font-display text-lg font-bold">{player.gwPts * (isC ? 2 : 1)}</span>
                </li>
              ))}
            </ul>
          </section>

          <p className="rounded-2xl bg-muted/60 p-4 text-sm text-muted-foreground">
            Make transfers, captain changes and chips on the FPL site as usual. Whatever your team is at each gameweek
            deadline is what plays in your rooms.
          </p>
        </div>
      </div>
    </div>
  );
}
