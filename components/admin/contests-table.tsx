"use client";

import { ChevronRightIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ROOM_THEME } from "@/components/game/room-theme";
import { StatusBadge } from "@/components/game/status-badge";
import { PageHeader } from "@/components/page-header";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { AdminContest } from "@/lib/demo/data";
import { formatNaira } from "@/lib/money";

const FILTERS = ["all", "open", "live", "settled", "cancelled"] as const;

export function ContestsTable({ contests }: { contests: AdminContest[] }) {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("all");
  const rows = filter === "all" ? contests : contests.filter((c) => c.status === filter);
  return (
    <div className="space-y-6">
      <PageHeader title="Contests" description="One contest per room per gameweek." />
      <Tabs value={filter} onValueChange={(v) => setFilter(v as (typeof FILTERS)[number])}>
        <TabsList className="h-9! rounded-xl">
          {FILTERS.map((f) => (
            <TabsTrigger key={f} value={f} className="rounded-lg px-3 capitalize">
              {f}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      <div className="overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/8">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead className="pl-4">Contest</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Managers</TableHead>
              <TableHead className="text-right">Entry fees</TableHead>
              <TableHead className="text-right">Prize pool</TableHead>
              <TableHead className="text-right">Winners</TableHead>
              <TableHead className="w-10 pr-4" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((c) => (
              <TableRow key={c.id} className="relative">
                <TableCell className="pl-4">
                  <Link href={`/admin/contests/${c.id}`} className="flex items-center gap-3 font-medium after:absolute after:inset-0">
                    <span className="size-7 rounded-lg" style={{ backgroundImage: ROOM_THEME[c.slug].cover }} />
                    {c.room} · GW{c.event}
                  </Link>
                </TableCell>
                <TableCell>
                  <StatusBadge status={c.status} />
                </TableCell>
                <TableCell className="text-right tabular-nums">{c.entrants.toLocaleString("en-NG")}</TableCell>
                <TableCell className="text-right tabular-nums">{formatNaira(c.poolKobo)}</TableCell>
                <TableCell className="text-right tabular-nums">{c.prizePoolKobo ? formatNaira(c.prizePoolKobo) : "–"}</TableCell>
                <TableCell className="text-right tabular-nums">{c.winners || "–"}</TableCell>
                <TableCell className="pr-4">
                  <ChevronRightIcon className="size-4 text-muted-foreground" />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
