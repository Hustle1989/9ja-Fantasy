import { ActivityIcon, ArrowRightIcon, BanknoteIcon, TrophyIcon, UsersIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { RevenueChart } from "@/components/charts/revenue-chart";
import { StatusBadge } from "@/components/game/status-badge";
import { PageHeader, SectionTitle } from "@/components/page-header";
import { StatTile } from "@/components/stat-tile";
import { ADMIN_CONTESTS, ADMIN_KPIS, GW, REVENUE_BY_GW, WITHDRAWALS } from "@/lib/demo/data";
import { formatDateTime } from "@/lib/format";
import { formatNaira, formatNairaCompact } from "@/lib/money";

export const metadata: Metadata = { title: "Overview" };

const revenueTrend = REVENUE_BY_GW.map((r) => r.revenueKobo);

export default function AdminOverviewPage() {
  const pending = WITHDRAWALS.filter((w) => w.status === "pending");
  const live = ADMIN_CONTESTS.filter((c) => c.status === "live");
  const open = ADMIN_CONTESTS.filter((c) => c.status === "open");

  return (
    <div className="space-y-8">
      <PageHeader title="Overview" description={`${GW.live.name} is live. ${GW.next.name} entries are open.`} />

      <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatTile
          label="Managers"
          value={ADMIN_KPIS.managers.toLocaleString("en-NG")}
          icon={<UsersIcon />}
          delta={{ value: `+${ADMIN_KPIS.managersDelta}`, direction: "up" }}
          deltaLabel="this week"
        />
        <StatTile
          label={`Playing ${GW.live.name}`}
          value={ADMIN_KPIS.activeThisGw.toLocaleString("en-NG")}
          icon={<ActivityIcon />}
          delta={{ value: `${Math.abs(ADMIN_KPIS.activeDelta)}%`, direction: ADMIN_KPIS.activeDelta >= 0 ? "up" : "down" }}
          deltaLabel="vs GW14"
        />
        <StatTile
          label="Entry fees this gameweek"
          value={formatNairaCompact(ADMIN_KPIS.poolsKobo)}
          icon={<TrophyIcon />}
          delta={{ value: `${Math.abs(ADMIN_KPIS.poolsDelta)}%`, direction: ADMIN_KPIS.poolsDelta >= 0 ? "up" : "down" }}
          deltaLabel="vs GW14"
        />
        <StatTile
          label="Platform revenue, season"
          value={formatNairaCompact(ADMIN_KPIS.revenueSeasonKobo)}
          icon={<BanknoteIcon />}
          trend={revenueTrend}
          hint="GW1 to GW14"
        />
      </section>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.6fr_1fr]">
        <RevenueChart data={REVENUE_BY_GW} />

        <section>
          <SectionTitle
            action={
              <Link href="/admin/withdrawals" className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
                Review all <ArrowRightIcon className="size-3.5" />
              </Link>
            }
          >
            Withdrawals to review
          </SectionTitle>
          <div className="rounded-2xl bg-card ring-1 ring-foreground/8">
            <div className="flex items-baseline justify-between border-b px-4 py-3">
              <p className="text-sm text-muted-foreground">{pending.length} pending</p>
              <p className="font-display font-semibold">{formatNaira(ADMIN_KPIS.pendingWithdrawalsKobo)}</p>
            </div>
            <ul className="divide-y">
              {pending.slice(0, 5).map((w) => (
                <li key={w.id} className="flex items-center gap-3 px-4 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{w.user}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {w.bank} {w.account} · {formatDateTime(new Date(w.requested))}
                    </p>
                  </div>
                  {!w.nameMatches && <StatusBadge status="failed" label="Name mismatch" />}
                  <span className="font-display font-semibold tabular-nums">{formatNaira(w.amountKobo)}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>

      <section>
        <SectionTitle
          action={
            <Link href="/admin/contests" className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
              All contests <ArrowRightIcon className="size-3.5" />
            </Link>
          }
        >
          Contests in play
        </SectionTitle>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
          {[...live, ...open].slice(0, 10).map((c) => (
            <Link key={c.id} href={`/admin/contests/${c.id}`} className="rounded-2xl bg-card p-4 ring-1 ring-foreground/8 transition hover:ring-primary/40">
              <p className="truncate font-semibold">
                {c.room} · GW{c.event}
              </p>
              <div className="mt-2 flex items-center justify-between gap-2">
                <p className="font-display text-xl font-bold">{c.entrants.toLocaleString("en-NG")}</p>
                <StatusBadge status={c.status} />
              </div>
              <p className="text-xs text-muted-foreground">managers · {formatNaira(c.poolKobo)} in fees</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
