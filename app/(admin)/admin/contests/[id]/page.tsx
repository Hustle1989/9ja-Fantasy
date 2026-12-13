import { ArrowLeftIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ContestActions } from "@/components/admin/contest-actions";
import { Leaderboard } from "@/components/game/leaderboard";
import { StatusBadge } from "@/components/game/status-badge";
import { PageHeader, SectionTitle } from "@/components/page-header";
import { StatTile } from "@/components/stat-tile";
import { ADMIN_CONTESTS, contestResult, leaderboard } from "@/lib/demo/data";
import { formatNaira } from "@/lib/money";

type Params = Promise<{ id: string }>;

export function generateStaticParams() {
  return ADMIN_CONTESTS.map((c) => ({ id: c.id }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  const c = ADMIN_CONTESTS.find((x) => x.id === id);
  return { title: c ? `${c.room} · GW${c.event}` : "Contest" };
}

export default async function AdminContestPage({ params }: { params: Params }) {
  const { id } = await params;
  const contest = ADMIN_CONTESTS.find((x) => x.id === id);
  if (!contest) notFound();
  const label = `${contest.room} · GW${contest.event}`;
  const perWinner = contest.winners ? Math.floor(contest.prizePoolKobo / contest.winners) : 0;
  const platformKobo = contest.status === "cancelled" ? 0 : contest.poolKobo - perWinner * contest.winners;

  // Settled and live contests show their table; open ones list the latest entries.
  const result = contest.status === "open" ? null : contestResult(contest.slug, contest.event, 20);
  const recent = contest.status === "open" ? leaderboard(contest.slug, contest.event, contest.entrants, null, null, 12).rows : [];

  return (
    <div className="space-y-8">
      <Link href="/admin/contests" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground">
        <ArrowLeftIcon className="size-4" /> Contests
      </Link>
      <PageHeader
        title={
          <span className="flex flex-wrap items-center gap-3">
            {label} <StatusBadge status={contest.status} />
          </span>
        }
        description={`Contest ${contest.id} · 40% paid to the top 30%, max 10 winners`}
        actions={<ContestActions label={label} status={contest.status} entrants={contest.entrants} poolKobo={contest.poolKobo} />}
      />

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile label="Managers" value={contest.entrants.toLocaleString("en-NG")} />
        <StatTile label="Entry fees" value={formatNaira(contest.poolKobo)} />
        <StatTile
          label="Prize pool"
          value={contest.prizePoolKobo ? formatNaira(contest.prizePoolKobo) : "–"}
          hint={contest.winners ? `${contest.winners} × ${formatNaira(perWinner)}` : "Refunded"}
        />
        <StatTile label="Platform share" value={formatNaira(platformKobo)} hint="Including rounding" />
      </section>

      {contest.status === "cancelled" && (
        <p className="rounded-2xl bg-muted/60 p-5 text-muted-foreground">
          Cancelled at the deadline with {contest.entrants} managers (minimum 3). Both entries were refunded automatically.
        </p>
      )}

      {result && result.status !== "cancelled" && (
        <section>
          <SectionTitle>{result.status === "live" ? "Live table (estimate)" : "Final table"}</SectionTitle>
          <Leaderboard rows={result.board.rows} winners={result.winners} live={result.status === "live"} />
        </section>
      )}

      {recent.length > 0 && (
        <section>
          <SectionTitle>Latest entries</SectionTitle>
          <ul className="divide-y overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/8">
            {recent.map((r, i) => (
              <li key={r.team} className="flex items-center justify-between px-4 py-3">
                <div>
                  <p className="font-medium">{r.team}</p>
                  <p className="text-xs text-muted-foreground">{r.manager}</p>
                </div>
                <span className="text-sm text-muted-foreground">{i * 3 + 2} min ago</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
