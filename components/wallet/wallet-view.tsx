"use client";

import { ArrowUpRightIcon, BadgeCheckIcon, Building2Icon, LockIcon, PlusIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { GlowBlobs, WaveBackdrop } from "@/components/brand/wave-backdrop";
import { SectionTitle } from "@/components/page-header";
import { StatTile } from "@/components/stat-tile";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TxnRow } from "@/components/wallet/txn-row";
import { DEMO_USER, type Txn } from "@/lib/demo/data";
import { formatNaira } from "@/lib/money";
import { cn } from "@/lib/utils";

const PRESETS = [1_000, 2_500, 5_000, 10_000];
const MIN_TOPUP = 500;
const MIN_WITHDRAW = 1_000;

const FILTERS: { value: string; label: string; types: Txn["type"][] }[] = [
  { value: "all", label: "All", types: ["deposit", "entry_fee", "prize", "refund", "withdrawal"] },
  { value: "in", label: "Top-ups", types: ["deposit"] },
  { value: "entries", label: "Entries", types: ["entry_fee"] },
  { value: "wins", label: "Prizes & refunds", types: ["prize", "refund"] },
  { value: "out", label: "Withdrawals", types: ["withdrawal"] },
];

function sum(txns: Txn[], type: Txn["type"]) {
  return Math.abs(txns.filter((t) => t.type === type).reduce((s, t) => s + t.amountKobo, 0));
}

export function WalletView({ balanceKobo, transactions }: { balanceKobo: number; transactions: Txn[] }) {
  const [balance, setBalance] = useState(balanceKobo);
  const [txns, setTxns] = useState(transactions);
  const [dialog, setDialog] = useState<"topup" | "withdraw" | null>(null);
  const [amount, setAmount] = useState("5000");
  const [pending, setPending] = useState(false);
  const pendingWithdrawals = txns.filter((t) => t.type === "withdrawal" && t.status === "pending");

  const naira = Number(amount.replace(/[^\d]/g, "")) || 0;
  const topupError = naira > 0 && naira < MIN_TOPUP ? `The minimum top-up is ${formatNaira(MIN_TOPUP * 100)}.` : null;
  const withdrawError =
    naira > 0 && naira < MIN_WITHDRAW
      ? `The minimum withdrawal is ${formatNaira(MIN_WITHDRAW * 100)}.`
      : naira * 100 > balance
        ? "That's more than your balance."
        : null;

  function open(kind: "topup" | "withdraw") {
    setAmount(kind === "topup" ? "5000" : String(Math.min(10_000, Math.floor(balance / 100))));
    setDialog(kind);
  }

  function addTxn(t: Omit<Txn, "id" | "date">) {
    setTxns((list) => [{ ...t, id: `local-${list.length}`, date: new Date().toISOString() }, ...list]);
  }

  function topUp() {
    setPending(true);
    setTimeout(() => {
      setPending(false);
      setDialog(null);
      setBalance((b) => b + naira * 100);
      addTxn({ type: "deposit", amountKobo: naira * 100, title: "Top-up", detail: "Paystack · card •••• 4081" });
      toast.success(`${formatNaira(naira * 100)} added to your wallet`, { description: "Preview only. No payment was taken." });
    }, 1200);
  }

  function withdraw() {
    setPending(true);
    setTimeout(() => {
      setPending(false);
      setDialog(null);
      setBalance((b) => b - naira * 100);
      addTxn({
        type: "withdrawal",
        amountKobo: -naira * 100,
        title: "Withdrawal",
        detail: `${DEMO_USER.bank.name} ••• ${DEMO_USER.bank.last4}`,
        status: "pending",
      });
      toast.success("Withdrawal requested", { description: "An admin reviews it, usually within a few hours." });
    }, 900);
  }

  return (
    <div className="space-y-8">
      {/* Balance: the one hero number on this page */}
      <section className="bg-brand relative isolate overflow-hidden rounded-3xl p-6 text-white sm:p-8">
        <GlowBlobs />
        <WaveBackdrop lines={18} opacity={0.13} />
        <div className="relative flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-sm text-white/70">Wallet balance</p>
            <p className="font-display text-6xl leading-none font-black tracking-tight sm:text-7xl">{formatNaira(balance)}</p>
            {pendingWithdrawals.length > 0 && (
              <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-white/75">
                <LockIcon className="size-3.5" />
                {formatNaira(Math.abs(pendingWithdrawals.reduce((s, t) => s + t.amountKobo, 0)))} waiting for withdrawal approval
              </p>
            )}
          </div>
          <div className="flex gap-2">
            <Button onClick={() => open("topup")} className="h-11 rounded-full bg-orange px-5 font-bold text-orange-foreground hover:bg-orange/90">
              <PlusIcon /> Top up
            </Button>
            <Button
              onClick={() => open("withdraw")}
              variant="outline"
              className="h-11 rounded-full border-white/25 bg-white/5 px-5 text-white hover:bg-white/15 hover:text-white dark:bg-white/5"
            >
              <ArrowUpRightIcon /> Withdraw
            </Button>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile label="Topped up" value={formatNaira(sum(txns, "deposit"))} hint="This season" />
        <StatTile label="Won" value={formatNaira(sum(txns, "prize"))} hint="Prizes paid to your wallet" />
        <StatTile label="Spent on entries" value={formatNaira(sum(txns, "entry_fee"))} hint={`Refunds ${formatNaira(sum(txns, "refund"))}`} />
        <StatTile label="Withdrawn" value={formatNaira(sum(txns, "withdrawal"))} hint="Including pending" />
      </section>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.6fr_1fr]">
        <section>
          <SectionTitle>History</SectionTitle>
          <Tabs defaultValue="all" className="gap-3">
            <TabsList className="h-9! w-full justify-start overflow-x-auto rounded-xl sm:w-fit">
              {FILTERS.map((f) => (
                <TabsTrigger key={f.value} value={f.value} className="rounded-lg px-3">
                  {f.label}
                </TabsTrigger>
              ))}
            </TabsList>
            {FILTERS.map((f) => {
              const list = txns.filter((t) => f.types.includes(t.type));
              return (
                <TabsContent key={f.value} value={f.value}>
                  {list.length ? (
                    <ul className="divide-y overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/8">
                      {list.map((t) => (
                        <TxnRow key={t.id} txn={t} />
                      ))}
                    </ul>
                  ) : (
                    <p className="rounded-2xl bg-card px-4 py-10 text-center text-sm text-muted-foreground ring-1 ring-foreground/8">
                      Nothing here yet.
                    </p>
                  )}
                </TabsContent>
              );
            })}
          </Tabs>
        </section>

        <div className="space-y-6">
          <section>
            <SectionTitle action={<Button variant="ghost" size="sm" onClick={() => toast("Changing bank accounts isn't part of the preview")}>Change</Button>}>
              Payout account
            </SectionTitle>
            <div className="rounded-2xl bg-card p-4 ring-1 ring-foreground/8">
              <div className="flex items-center gap-3">
                <span className="flex size-11 items-center justify-center rounded-xl bg-ink text-ink-foreground">
                  <Building2Icon className="size-5" />
                </span>
                <div>
                  <p className="font-semibold">
                    {DEMO_USER.bank.name} ••• {DEMO_USER.bank.last4}
                  </p>
                  <p className="text-sm text-muted-foreground">{DEMO_USER.bank.accountName}</p>
                </div>
              </div>
              <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-primary">
                <BadgeCheckIcon className="size-3.5" /> Name matches your account
              </p>
            </div>
          </section>
          <section className="space-y-2 rounded-2xl bg-muted/60 p-4 text-sm text-muted-foreground">
            <p className="font-semibold text-foreground">How withdrawals work</p>
            <p>Withdraw from {formatNaira(MIN_WITHDRAW * 100)}. The money leaves your balance straight away so it can&apos;t be spent twice.</p>
            <p>An admin checks the request, then Paystack sends it to your bank. If a transfer fails, the money comes back to your wallet.</p>
          </section>
        </div>
      </div>

      {/* Top-up */}
      <Dialog open={dialog === "topup"} onOpenChange={(o) => !o && setDialog(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display text-xl">Top up your wallet</DialogTitle>
            <DialogDescription>Pay by card, bank transfer or USSD through Paystack.</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-4 gap-2">
            {PRESETS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setAmount(String(p))}
                className={cn(
                  "rounded-xl py-2.5 text-sm font-semibold ring-1 transition",
                  naira === p ? "bg-primary text-primary-foreground ring-primary" : "bg-muted ring-transparent hover:ring-primary/40",
                )}
              >
                {formatNaira(p * 100)}
              </button>
            ))}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="topup-amount">Amount (₦)</Label>
            <Input
              id="topup-amount"
              inputMode="numeric"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              aria-invalid={Boolean(topupError)}
              className="h-12 rounded-xl font-display text-xl font-bold"
            />
            {topupError && <p className="text-xs text-destructive">{topupError}</p>}
          </div>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" className="h-10 rounded-xl" />}>Cancel</DialogClose>
            <Button onClick={topUp} disabled={pending || !naira || Boolean(topupError)} className="h-10 rounded-xl font-bold">
              {pending && <Spinner />} Pay {naira ? formatNaira(naira * 100) : ""}
            </Button>
          </DialogFooter>
          <p className="text-center text-xs text-muted-foreground">Design preview: no payment page opens and nothing is charged.</p>
        </DialogContent>
      </Dialog>

      {/* Withdraw */}
      <Dialog open={dialog === "withdraw"} onOpenChange={(o) => !o && setDialog(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display text-xl">Withdraw to your bank</DialogTitle>
            <DialogDescription>Available: {formatNaira(balance)}</DialogDescription>
          </DialogHeader>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="withdraw-amount">Amount (₦)</Label>
              <button type="button" className="text-xs font-semibold text-primary" onClick={() => setAmount(String(Math.floor(balance / 100)))}>
                Withdraw all
              </button>
            </div>
            <Input
              id="withdraw-amount"
              inputMode="numeric"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              aria-invalid={Boolean(withdrawError)}
              className="h-12 rounded-xl font-display text-xl font-bold"
            />
            {withdrawError && <p className="text-xs text-destructive">{withdrawError}</p>}
          </div>
          <div className="flex items-center gap-3 rounded-xl bg-muted/60 p-3">
            <Building2Icon className="size-5 text-muted-foreground" />
            <div className="text-sm">
              <p className="font-semibold">
                {DEMO_USER.bank.name} ••• {DEMO_USER.bank.last4}
              </p>
              <p className="text-muted-foreground">{DEMO_USER.bank.accountName}</p>
            </div>
            <BadgeCheckIcon className="ml-auto size-4 text-primary" aria-label="Verified" />
          </div>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" className="h-10 rounded-xl" />}>Cancel</DialogClose>
            <Button onClick={withdraw} disabled={pending || !naira || Boolean(withdrawError)} className="h-10 rounded-xl font-bold">
              {pending && <Spinner />} Request {naira ? formatNaira(naira * 100) : ""}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
