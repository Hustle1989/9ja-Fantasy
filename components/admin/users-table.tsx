"use client";

import { MoreHorizontalIcon, SearchIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { StatusBadge } from "@/components/game/status-badge";
import { PageHeader } from "@/components/page-header";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ADMIN_STATIC, ADMIN_USERS } from "@/lib/demo/data";
import { formatDate } from "@/lib/format";
import { formatNaira } from "@/lib/money";

export function UsersTable() {
  const [q, setQ] = useState("");
  const needle = q.trim().toLowerCase();
  const rows = needle
    ? ADMIN_USERS.filter((u) => [u.name, u.email, u.team, String(u.teamId)].some((v) => v.toLowerCase().includes(needle)))
    : ADMIN_USERS;

  return (
    <div className="space-y-6">
      <PageHeader title="Users" description={`${ADMIN_STATIC.managers.toLocaleString("en-NG")} managers. Showing the most recent.`} />
      <div className="relative max-w-sm">
        <SearchIcon className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search name, email, team or FPL ID"
          className="h-10 rounded-full pl-10"
          aria-label="Search users"
        />
      </div>
      <div className="overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/8">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead className="pl-4">Manager</TableHead>
              <TableHead>FPL team</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Balance</TableHead>
              <TableHead className="text-right">Entries</TableHead>
              <TableHead className="text-right">Winnings</TableHead>
              <TableHead>Joined</TableHead>
              <TableHead className="w-10 pr-4" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((u) => (
              <TableRow key={u.id}>
                <TableCell className="pl-4">
                  <div className="flex items-center gap-3">
                    <Avatar className="size-8">
                      <AvatarFallback className="text-xs font-semibold">
                        {u.name
                          .split(" ")
                          .map((w) => w[0])
                          .join("")}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">{u.name}</p>
                      <p className="text-xs text-muted-foreground">{u.email}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  {u.teamId ? (
                    <>
                      <p>{u.team}</p>
                      <p className="text-xs text-muted-foreground">#{u.teamId}</p>
                    </>
                  ) : (
                    <span className="text-muted-foreground">Not linked</span>
                  )}
                </TableCell>
                <TableCell>
                  <StatusBadge status={u.status} />
                </TableCell>
                <TableCell className="text-right tabular-nums">{formatNaira(u.balanceKobo)}</TableCell>
                <TableCell className="text-right tabular-nums">{u.entries}</TableCell>
                <TableCell className="text-right tabular-nums">{formatNaira(u.winningsKobo)}</TableCell>
                <TableCell className="text-sm text-muted-foreground">{formatDate(new Date(u.joined))}</TableCell>
                <TableCell className="pr-4">
                  <DropdownMenu>
                    <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label={`Actions for ${u.name}`} />}>
                      <MoreHorizontalIcon />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuGroup>
                        <DropdownMenuItem onClick={() => toast(`Ledger for ${u.name} isn't part of the preview`)}>View ledger</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => toast(`Adjustment form isn't part of the preview`)}>Wallet adjustment</DropdownMenuItem>
                        <DropdownMenuItem variant="destructive" onClick={() => toast.success(`${u.name} suspended (preview)`)}>
                          Suspend
                        </DropdownMenuItem>
                      </DropdownMenuGroup>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
            {rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={8} className="py-12 text-center text-muted-foreground">
                  No one matches &ldquo;{q}&rdquo;.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
