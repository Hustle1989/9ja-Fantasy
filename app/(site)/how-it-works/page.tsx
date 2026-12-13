import { ArrowRightIcon, CheckIcon, ClockIcon, LockIcon, RadioIcon, TrophyIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { WaveBackdrop } from "@/components/brand/wave-backdrop";
import { ROOM_THEME } from "@/components/game/room-theme";
import { buttonVariants } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { prizeInfo, ROOMS } from "@/lib/demo/data";
import { formatNaira } from "@/lib/money";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "How it works",
  description: "Link your FPL team, join a gameweek room, and win a share of the prize pool. The full rules of 9ja Fantasy.",
};

const TIMELINE = [
  { icon: ClockIcon, title: "Entries open", body: "Each room opens a contest for the next gameweek as soon as the last one locks." },
  { icon: LockIcon, title: "Deadline", body: "Entries close at the FPL deadline. Rooms with fewer than 3 managers are cancelled and refunded." },
  { icon: RadioIcon, title: "Live", body: "Scores update during the matches. Live points are an estimate and don't include auto-subs." },
  { icon: TrophyIcon, title: "Settled", body: "Once FPL confirms the gameweek's points, the room is settled and prizes land in wallets." },
];

const RULES = [
  "One FPL team per account, and one entry per room per gameweek. You can enter all five rooms.",
  "Your score is your official FPL gameweek points minus transfer hits. Chips count as they do on FPL.",
  "40% of entry fees make up the prize pool. 9ja Fantasy keeps 60% to run the game and cover payment fees.",
  "The top 30% of a room win, at least 1 and at most 10 managers. Every winner gets the same amount.",
  "Managers tied at the prize line share the prize places they cover equally.",
  "Minimum top-up is ₦500. Minimum withdrawal is ₦1,000, to a bank account in your own name.",
  "You must be 18 or over to play.",
];

export default function HowItWorksPage() {
  return (
    <div>
      <section className="bg-brand relative isolate overflow-hidden text-white">
        <WaveBackdrop lines={20} opacity={0.12} />
        <div className="relative mx-auto max-w-6xl px-4 py-16 sm:py-20">
          <p className="font-semibold text-[#34b874]">How it works</p>
          <h1 className="mt-2 max-w-2xl font-display text-4xl leading-tight font-black tracking-tight sm:text-5xl">
            Play the team you already manage, for <span className="text-[#ff9558]">real prizes</span>
          </h1>
          <p className="mt-4 max-w-xl text-lg text-white/75">
            No new squad to build. Your Fantasy Premier League points do the talking, one gameweek at a time.
          </p>
        </div>
      </section>

      {/* Step 1: verification */}
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 lg:grid-cols-2">
        <div className="space-y-3">
          <span className="flex size-10 items-center justify-center rounded-full bg-primary font-display font-bold text-primary-foreground">1</span>
          <h2 className="font-display text-3xl font-black tracking-tight">Link your FPL team</h2>
          <p className="text-muted-foreground">
            Find your team ID in the FPL website address on your Points page. We give you a short code to add to your
            FPL team name for a moment, check it, and your team is verified. Then change the name back.
          </p>
        </div>
        <div className="rounded-2xl bg-card p-5 ring-1 ring-foreground/8">
          <p className="text-sm text-muted-foreground">Your FPL team name, while verifying</p>
          <div className="mt-2 flex items-center justify-between rounded-xl bg-muted px-4 py-3">
            <span className="font-display text-lg font-bold">
              Eko Eleven <span className="rounded-md bg-orange px-1.5 py-0.5 text-orange-foreground">9JA-4F7K</span>
            </span>
            <span className="inline-flex items-center gap-1 text-sm font-semibold text-primary">
              <CheckIcon className="size-4" /> Verified
            </span>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">fantasy.premierleague.com/entry/2489117/event/15</p>
        </div>
      </section>

      {/* Step 2: rooms and prizes */}
      <section className="border-y bg-card">
        <div className="mx-auto max-w-6xl space-y-8 px-4 py-16">
          <div className="max-w-2xl space-y-3">
            <span className="flex size-10 items-center justify-center rounded-full bg-primary font-display font-bold text-primary-foreground">2</span>
            <h2 className="font-display text-3xl font-black tracking-tight">Join a room</h2>
            <p className="text-muted-foreground">
              Top up your wallet with Paystack (card, transfer or USSD), then join as many rooms as you like before the
              deadline. Here&apos;s what this gameweek&apos;s rooms would pay if they closed now:
            </p>
          </div>
          <div className="overflow-hidden rounded-2xl ring-1 ring-foreground/8">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead>Room</TableHead>
                  <TableHead className="text-right">Entry</TableHead>
                  <TableHead className="text-right">Managers</TableHead>
                  <TableHead className="text-right">Prize pool</TableHead>
                  <TableHead className="text-right">Winners</TableHead>
                  <TableHead className="text-right">Each wins</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {ROOMS.map((r) => {
                  const p = prizeInfo(r.feeKobo, r.next.entrants);
                  return (
                    <TableRow key={r.slug}>
                      <TableCell>
                        <span className="flex items-center gap-2.5 font-semibold">
                          <span className="size-4 rounded-full" style={{ backgroundImage: ROOM_THEME[r.slug].cover }} />
                          {r.name}
                        </span>
                      </TableCell>
                      <TableCell className="text-right tabular-nums">{formatNaira(r.feeKobo)}</TableCell>
                      <TableCell className="text-right tabular-nums">{r.next.entrants.toLocaleString("en-NG")}</TableCell>
                      <TableCell className="text-right tabular-nums">{formatNaira(p.prizePoolKobo)}</TableCell>
                      <TableCell className="text-right tabular-nums">{p.winners}</TableCell>
                      <TableCell className="text-right font-semibold text-primary tabular-nums">{formatNaira(p.perWinnerKobo)}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </div>
      </section>

      {/* Step 3: the gameweek */}
      <section className="mx-auto max-w-6xl space-y-8 px-4 py-16">
        <div className="max-w-2xl space-y-3">
          <span className="flex size-10 items-center justify-center rounded-full bg-primary font-display font-bold text-primary-foreground">3</span>
          <h2 className="font-display text-3xl font-black tracking-tight">Follow the gameweek</h2>
        </div>
        <ol className="grid gap-4 md:grid-cols-4">
          {TIMELINE.map((t, i) => (
            <li key={t.title} className="relative rounded-2xl bg-card p-5 ring-1 ring-foreground/8">
              <div className="flex items-center gap-3">
                <span
                  className={cn(
                    "flex size-9 items-center justify-center rounded-full",
                    i === 3 ? "bg-orange text-orange-foreground" : "bg-secondary text-secondary-foreground",
                  )}
                >
                  <t.icon className="size-4" />
                </span>
                <h3 className="font-display font-bold">{t.title}</h3>
              </div>
              <p className="mt-3 text-sm text-muted-foreground">{t.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Rules */}
      <section className="mx-auto max-w-6xl px-4 pb-20">
        <div className="grid grid-cols-1 gap-8 rounded-3xl bg-card p-6 ring-1 ring-foreground/8 sm:p-10 lg:grid-cols-[1fr_1.6fr]">
          <div className="space-y-3">
            <h2 className="font-display text-3xl font-black tracking-tight">The rules, in full</h2>
            <p className="text-muted-foreground">Short enough to read before your first entry.</p>
            <Link href="/auth/sign-up" className={cn(buttonVariants(), "mt-2 h-10 rounded-full px-5 font-semibold")}>
              Create account <ArrowRightIcon />
            </Link>
          </div>
          <ul className="space-y-3">
            {RULES.map((r) => (
              <li key={r} className="flex items-start gap-3">
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/12 text-primary">
                  <CheckIcon className="size-3" />
                </span>
                {r}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
