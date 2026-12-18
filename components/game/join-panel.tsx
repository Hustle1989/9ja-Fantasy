"use client";

import { CheckCircle2Icon, ShieldCheckIcon, WalletIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { DeadlineText } from "@/components/game/deadline";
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
import { Spinner } from "@/components/ui/spinner";
import { formatNaira } from "@/lib/money";

export function JoinPanel({
  roomName,
  feeKobo,
  joined: initiallyJoined,
  eventName,
  deadline,
  teamName,
  balanceKobo,
}: {
  roomName: string;
  feeKobo: number;
  joined: boolean;
  /** The gameweek taking entries, e.g. "Gameweek 16". */
  eventName: string;
  deadline: string | null;
  teamName: string;
  balanceKobo: number;
}) {
  const [joined, setJoined] = useState(initiallyJoined);
  const [balance, setBalance] = useState(balanceKobo);
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const enough = balance >= feeKobo;

  function confirm() {
    setPending(true);
    setTimeout(() => {
      setPending(false);
      setOpen(false);
      setJoined(true);
      setBalance((b) => b - feeKobo);
      toast.success(`You're in ${roomName} for ${eventName}`, {
        description: `${formatNaira(feeKobo)} was taken from your wallet (preview, nothing was charged).`,
      });
    }, 700);
  }

  return (
    <aside className="h-fit rounded-3xl bg-card p-5 ring-1 ring-foreground/8 lg:sticky lg:top-24">
      {joined ? (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-full bg-primary/12 text-primary">
              <CheckCircle2Icon className="size-6" />
            </span>
            <div>
              <p className="font-display text-lg font-bold">You&apos;re in</p>
              <p className="text-sm text-muted-foreground">
                {roomName} · {eventName}
              </p>
            </div>
          </div>
          <div className="rounded-2xl bg-muted/60 p-4 text-sm">
            <p>
              Playing with <span className="font-semibold">{teamName}</span>. Whatever team you have on FPL at the
              deadline is the one that counts.
            </p>
          </div>
          <p className="text-sm text-muted-foreground">
            Deadline: <DeadlineText deadline={deadline} className="font-medium text-foreground" />
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          <div>
            <p className="text-sm text-muted-foreground">Join {eventName}</p>
            <p className="font-display text-4xl font-black tracking-tight">{formatNaira(feeKobo)}</p>
          </div>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Wallet balance</dt>
              <dd className="font-medium tabular-nums">{formatNaira(balance)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">After joining</dt>
              <dd className="font-medium tabular-nums">{enough ? formatNaira(balance - feeKobo) : "–"}</dd>
            </div>
          </dl>
          {enough ? (
            <Button className="h-12 w-full rounded-xl text-base font-bold" onClick={() => setOpen(true)}>
              Join for {formatNaira(feeKobo)}
            </Button>
          ) : (
            <Link href="/wallet" className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-orange font-bold text-orange-foreground">
              <WalletIcon className="size-4" /> Top up to join
            </Link>
          )}
          <p className="flex items-start gap-2 text-xs text-muted-foreground">
            <ShieldCheckIcon className="mt-0.5 size-3.5 shrink-0" />
            If fewer than 3 managers join by the deadline, the room is cancelled and you get your fee back.
          </p>
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display text-xl">
              Join {roomName} for {eventName}?
            </DialogTitle>
            <DialogDescription>The entry fee comes out of your wallet now.</DialogDescription>
          </DialogHeader>
          <dl className="space-y-2 rounded-xl bg-muted/60 p-4 text-sm">
            {[
              ["Entry fee", formatNaira(feeKobo)],
              ["FPL team", teamName],
              ["Wallet after", formatNaira(balance - feeKobo)],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between">
                <dt className="text-muted-foreground">{k}</dt>
                <dd className="font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="text-xs text-muted-foreground">
            Entries can&apos;t be withdrawn once confirmed. You&apos;re only refunded if the room is cancelled.
          </p>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" className="h-10 rounded-xl" />}>Cancel</DialogClose>
            <Button className="h-10 rounded-xl font-bold" onClick={confirm} disabled={pending}>
              {pending && <Spinner />} Confirm and join
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </aside>
  );
}
