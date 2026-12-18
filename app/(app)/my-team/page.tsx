import { BadgeCheckIcon, CircleAlertIcon, ExternalLinkIcon, LinkIcon, RefreshCwIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Jersey } from "@/components/brand/jersey";
import { Pitch } from "@/components/game/pitch";
import { StatusBadge } from "@/components/game/status-badge";
import { PageHeader, SectionTitle } from "@/components/page-header";
import { StatTile } from "@/components/stat-tile";
import { buttonVariants } from "@/components/ui/button";
import { clubOf, DEMO_USER, roomBySlug, SAMPLE_TEAM } from "@/lib/demo/data";
import { gameweekLabels, getPreview } from "@/lib/preview";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "My team" };

const CHIPS: Record<string, string> = {
  bboost: "Bench Boost",
  "3xc": "Triple Captain",
  freehit: "Free Hit",
  wildcard: "Wildcard",
  manager: "Assistant Manager",
};

const PROBLEM: Record<string, string> = {
  "not-found": "FPL can't find this team any more. Link it again from the button above.",
  "no-picks": "This team has no picks for the current gameweek on FPL yet. Below is the sample squad until it does.",
  unavailable: "FPL isn't answering right now. Below is the sample squad; your real one will be back when FPL is.",
};

export default async function MyTeamPage() {
  const { gw, viewer, world } = await getPreview();
  const labels = gameweekLabels(gw, world);
  const team = viewer.team;
  const squad = viewer.squad;
  const starters = squad.filter((s) => !s.bench);
  const captain = starters.find((s) => s.captain) ?? squad.find((s) => s.captain);
  const best = [...starters].sort((a, b) => b.points - a.points).slice(0, 3);
  const playing = world.entries.filter((e) => e.event === world.live.event && e.status !== "open");
  const event = team?.event ?? world.live.event;

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={
          <span className="inline-flex items-center gap-1.5">
            {viewer.linked ? (
              viewer.verified ? (
                <>
                  <BadgeCheckIcon className="size-4" /> Verified FPL team
                </>
              ) : (
                <>
                  <CircleAlertIcon className="size-4" /> Linked FPL team, not verified
                </>
              )
            ) : (
              "Sample team"
            )}
          </span>
        }
        title={viewer.teamName}
        description={
          team
            ? `FPL team ${team.teamId} · managed by ${team.managerName}`
            : viewer.linked
              ? `FPL team ${viewer.teamId}`
              : `A made-up squad for ${DEMO_USER.name}. Link your own FPL team to see your real players and points.`
        }
        actions={
          viewer.linked ? (
            <>
              <a
                href={`https://fantasy.premierleague.com/entry/${viewer.teamId}/event/${event}`}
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
          ) : (
            <Link href="/onboarding/fpl" className={cn(buttonVariants(), "h-9 rounded-full px-4 font-semibold")}>
              <LinkIcon /> Link your FPL team
            </Link>
          )
        }
      />

      {viewer.problem && (
        <p className="flex items-start gap-2 rounded-2xl bg-warning/10 px-4 py-3 text-sm">
          <CircleAlertIcon className="mt-0.5 size-4 shrink-0 text-orange-text" /> {PROBLEM[viewer.problem]}
        </p>
      )}

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile
          label={`${labels.liveName} points`}
          value={viewer.points}
          hint={
            <span className="flex flex-wrap items-center gap-1.5">
              <StatusBadge
                status={labels.phase === "live" ? "live" : labels.phase === "final" ? "settled" : "pending"}
                label={labels.phase === "live" ? "Live" : labels.phase === "final" ? "Final" : "Checking"}
              />
              {team && team.transferCost > 0 && <span>after a −{team.transferCost} hit</span>}
              {gw.current?.average ? <span>FPL avg {gw.current.average}</span> : null}
            </span>
          }
        />
        {team ? (
          <StatTile
            label="Overall FPL rank"
            value={team.overallRank ? team.overallRank.toLocaleString("en-NG") : "–"}
            hint={team.overallPoints !== null ? `${team.overallPoints.toLocaleString("en-NG")} pts this season` : undefined}
          />
        ) : (
          <StatTile
            label="Overall FPL rank"
            value={SAMPLE_TEAM.overallRank.toLocaleString("en-NG")}
            delta={{ value: SAMPLE_TEAM.rankGain.toLocaleString("en-NG"), direction: "up" }}
            deltaLabel={`since GW${world.live.event - 1}`}
          />
        )}
        <StatTile
          label="Squad value"
          value={`£${(team?.valueM ?? SAMPLE_TEAM.valueM).toFixed(1)}m`}
          hint={`£${(team?.bankM ?? SAMPLE_TEAM.bankM).toFixed(1)}m in the bank`}
        />
        <StatTile
          label="Captain"
          value={captain ? captain.player.web : "–"}
          hint={captain ? `${captain.points} pts with the armband${team?.chip === "3xc" ? " (×3)" : ""}` : undefined}
        />
      </section>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.5fr_1fr]">
        <section>
          <SectionTitle
            action={
              <span className="text-sm text-muted-foreground">
                {team ? (team.chip ? `${CHIPS[team.chip] ?? team.chip} played` : "From FPL, updated every few minutes") : "Sample squad"}
              </span>
            }
          >
            {labels.liveName} team
          </SectionTitle>
          <Pitch squad={squad} />
        </section>

        <div className="space-y-8">
          <section>
            <SectionTitle>Playing in</SectionTitle>
            <ul className="divide-y overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/8">
              {playing.map((e) => (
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
              {best.map(({ player, captain: isC, points }) => {
                const club = clubOf(player.club);
                return (
                  <li key={player.id} className="flex items-center gap-3 overflow-hidden rounded-2xl bg-card pr-4 ring-1 ring-foreground/8">
                    <span className="bg-brand flex h-14 w-14 items-end justify-center">
                      <Jersey kit={club.kit} className="-mb-1 size-12" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate">
                        <span className="font-normal">{player.first} </span>
                        <span className="font-bold">{player.last}</span>
                        {isC && <span className="ml-1.5 rounded-full bg-orange px-1.5 text-[10px] font-black text-orange-foreground">C</span>}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {club.name} · £{player.price.toFixed(1)}m
                      </p>
                    </div>
                    <span className="font-display text-lg font-bold">{points}</span>
                  </li>
                );
              })}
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
