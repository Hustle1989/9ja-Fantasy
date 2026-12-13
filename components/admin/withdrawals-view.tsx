"use client";

import { AlertTriangleIcon, CheckIcon, PhoneOffIcon, XIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { StatusBadge } from "@/components/game/status-badge";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { WITHDRAWALS, type WithdrawalRow } from "@/lib/demo/data";
import { formatDateTime } from "@/lib/format";
import { formatNaira } from "@/lib/money";

export function WithdrawalsView() {
  const [rows, setRows] = useState(WITHDRAWALS);
  const [filter, setFilter] = useState("pending");
  const [action, setAction] = useState<{ row: WithdrawalRow; kind: "approve" | "reject" } | null>(null);
  const shown = filter === "pending" ? rows.filter((r) => r.status === "pending") : rows;
  const pendingTotal = rows.filter((r) => r.status === "pending").reduce((s, r) => s + r.amountKobo, 0);

  function apply() {
    if (!action) return;
    const { row, kind } = action;
    setRows((list) => list.map((r) => (r.id === row.id ? { ...r, status: kind === "approve" ? "approved" : "rejected" } : r)));
    setAction(null);
    toast.success(kind === "approve" ? `Approved ${formatNaira(row.amountKobo)} to ${row.user}` : `Rejected, ${formatNaira(row.amountKobo)} returned to ${row.user}'s wallet`, {
      description: "Preview only. No transfer was sent.",
    });
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Withdrawals"
        description={`${rows.filter((r) => r.status === "pending").length} waiting · ${formatNaira(pendingTotal)} in total`}
      />
      <Tabs value={filter} onValueChange={(v) => setFilter(String(v))}>
        <TabsList className="h-9! rounded-xl">
          <TabsTrigger value="pending" className="rounded-lg px-3">
            Pending
          </TabsTrigger>
          <TabsTrigger value="all" className="rounded-lg px-3">
            All
          </TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/8">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead className="pl-4">Manager</TableHead>
              <TableHead>Bank account</TableHead>
              <TableHead>Checks</TableHead>
              <TableHead>Requested</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead className="pr-4 text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {shown.map((r) => (
              <TableRow key={r.id}>
                <TableCell className="pl-4">
                  <p className="font-medium">{r.user}</p>
                  <p className="text-xs text-muted-foreground">{r.team}</p>
                </TableCell>
                <TableCell>
                  <p>
                    {r.bank} {r.account}
                  </p>
                  <p className="text-xs text-muted-foreground">{r.accountName}</p>
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {r.nameMatches ? (
                      <StatusBadge status="approved" label="Name match" />
                    ) : (
                      <StatusBadge status="failed" label="Name mismatch" />
                    )}
                    {!r.phoneVerified && (
                      <span className="inline-flex h-6 items-center gap-1 rounded-full bg-muted px-2 text-xs font-semibold text-muted-foreground">
                        <PhoneOffIcon className="size-3.5" /> No phone
                      </span>
                    )}
                  </div>
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">{formatDateTime(new Date(r.requested))}</TableCell>
                <TableCell className="text-right font-display font-semibold tabular-nums">{formatNaira(r.amountKobo)}</TableCell>
                <TableCell className="pr-4 text-right">
                  {r.status === "pending" ? (
                    <div className="flex justify-end gap-1.5">
                      <Button size="sm" variant="outline" className="rounded-lg" onClick={() => setAction({ row: r, kind: "reject" })}>
                        <XIcon /> Reject
                      </Button>
                      <Button size="sm" className="rounded-lg" onClick={() => setAction({ row: r, kind: "approve" })}>
                        <CheckIcon /> Approve
                      </Button>
                    </div>
                  ) : (
                    <StatusBadge status={r.status} />
                  )}
                </TableCell>
              </TableRow>
            ))}
            {shown.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="py-12 text-center text-muted-foreground">
                  Nothing waiting. Nice.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={Boolean(action)} onOpenChange={(o) => !o && setAction(null)}>
        <DialogContent className="sm:max-w-md">
          {action && (
            <>
              <DialogHeader>
                <DialogTitle className="font-display text-xl">
                  {action.kind === "approve" ? "Approve" : "Reject"} {formatNaira(action.row.amountKobo)} to {action.row.user}?
                </DialogTitle>
                <DialogDescription>
                  {action.kind === "approve"
                    ? `Paystack sends the money to ${action.row.bank} ${action.row.account} (${action.row.accountName}).`
                    : "The amount goes back to the manager's wallet and they're emailed your reason."}
                </DialogDescription>
              </DialogHeader>
              {action.kind === "approve" && !action.row.nameMatches && (
                <p className="flex gap-2 rounded-xl bg-destructive/10 p-3 text-sm text-destructive">
                  <AlertTriangleIcon className="mt-0.5 size-4 shrink-0" />
                  The bank account name doesn&apos;t match the profile name. Check before approving.
                </p>
              )}
              {action.kind === "reject" && <Textarea placeholder="Reason, shown to the manager" className="min-h-20 rounded-xl" />}
              <DialogFooter>
                <DialogClose render={<Button variant="outline" className="h-10 rounded-xl" />}>Cancel</DialogClose>
                <Button
                  variant={action.kind === "approve" ? "default" : "destructive"}
                  className="h-10 rounded-xl font-bold"
                  onClick={apply}
                >
                  {action.kind === "approve" ? "Approve and send" : "Reject withdrawal"}
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
