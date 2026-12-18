import { ArrowRightIcon, BadgeCheckIcon, LinkIcon, ShieldCheckIcon, TrophyIcon, WalletIcon, ZapIcon } from "lucide-react";
import Link from "next/link";
import { GlowBlobs, WaveBackdrop } from "@/components/brand/wave-backdrop";
import { DeadlineCountdown } from "@/components/game/deadline";
import { PlayerCard } from "@/components/game/player-card";
import { RoomCard } from "@/components/game/room-card";
import { buttonVariants } from "@/components/ui/button";
import { ADMIN_STATIC, prizeInfo, SAMPLE_TOP_PERFORMERS } from "@/lib/demo/data";
import { getTopPerformers } from "@/lib/fpl/view";
import { formatNaira, formatNairaCompact } from "@/lib/money";
import { gameweekLabels, getPublicPreview } from "@/lib/preview";
import { cn } from "@/lib/utils";

const TICKER = [
  "Garki Gunners won ₦41,200 in Pro",
  "Kano Kings won ₦34,560 in Amateur",
  "Lekki Lions won ₦24,960 in Rookie",
  "Owerri Wonders won ₦31,200 in Elite",
  "Ikeja Icons won ₦23,200 in Legend",
  "Eko Eleven won ₦36,080 in Amateur",
  "Jos Jets won ₦27,760 in Rookie",
  "Calabar Cruisers won ₦38,400 in Pro",
];

const STEPS = [
  {
    icon: LinkIcon,
    title: "Link your FPL team",
    body: "Enter your FPL team ID and add a short code to your team name. We confirm it's yours in seconds.",
  },
  {
    icon: WalletIcon,
    title: "Pick a room",
    body: "Top up with Paystack and join Rookie, Amateur, Pro, Elite or Legend before the gameweek deadline.",
  },
  {
    icon: TrophyIcon,
    title: "Top 30% win",
    body: "Your official FPL gameweek points decide it. The top 30% (up to 10) share the prize pool equally.",
  },
];

const FAQ = [
  {
    q: "Do I need a new team?",
    a: "No. You play the Fantasy Premier League team you already manage. Your transfers, captain and chips all count exactly as they do on FPL.",
  },
  {
    q: "How are winners decided?",
    a: "By official FPL gameweek points, minus any transfer hits, once FPL confirms the gameweek's scores. Ties at the cut-off share the prize places they cover.",
  },
  {
    q: "What happens if a room is quiet?",
    a: "A room needs at least 3 managers by the deadline. If it doesn't get them, the contest is cancelled and every entry fee goes straight back to your wallet.",
  },
  {
    q: "How do I withdraw?",
    a: "Withdraw from ₦1,000 to any Nigerian bank account in your own name. We check the account name, an admin approves it, and Paystack sends the transfer.",
  },
  {
    q: "Who can play?",
    a: "Anyone in Nigeria aged 18 or over with an FPL team. You'll verify your phone number before your first withdrawal.",
  },
];

// The gameweek, deadline and top performers come from FPL; re-render at most every 5 minutes.
export const revalidate = 300;

export default async function HomePage() {
  const { gw, world } = await getPublicPreview();
  const labels = gameweekLabels(gw, world);
  const top = await getTopPerformers(gw);
  const rooms = world.rooms;
  const featured = ["rookie", "pro", "legend"].map((s) => rooms.find((r) => r.slug === s)!);
  const totalPool = rooms.reduce((sum, r) => sum + prizeInfo(r.feeKobo, r.next.entrants).prizePoolKobo, 0);
  const performers = top?.players ?? SAMPLE_TOP_PERFORMERS;
  const performersName = top?.name ?? world.live.name;
  const performersLive = top ? top.phase === "live" : true;

  return (
    <>
      {/* Hero */}
      <section className="bg-brand relative isolate overflow-hidden pt-16 text-white">
        <GlowBlobs />
        <WaveBackdrop lines={26} opacity={0.12} />
        <div className="relative mx-auto grid grid-cols-1 max-w-6xl items-center gap-12 px-4 py-14 lg:grid-cols-[1.05fr_1fr] lg:py-20">
          <div className="space-y-7">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-sm font-medium ring-1 ring-white/15">
              <span className="size-2 animate-pulse rounded-full bg-[#34b874]" />
              {world.next.name} · entries open
            </span>
            <h1 className="font-display text-[2.75rem] leading-[1.02] font-black tracking-tight sm:text-6xl">
              Your FPL team.
              <br />
              <span className="text-[#ff9558]">Real prizes.</span>
              <br />
              Every gameweek.
            </h1>
            <p className="max-w-lg text-lg text-white/75">
              Bring the Fantasy Premier League team you already manage, join a room from ₦500, and win a share of
              the pool when your points top the table.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/auth/sign-up"
                className={cn(buttonVariants({ size: "lg" }), "h-12 rounded-full bg-orange px-6 text-base font-bold text-orange-foreground hover:bg-orange/90")}
              >
                Start playing <ArrowRightIcon />
              </Link>
              <Link
                href="#rooms"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "h-12 rounded-full border-white/25 bg-white/5 px-6 text-base text-white hover:bg-white/15 hover:text-white dark:bg-white/5",
                )}
              >
                See the rooms
              </Link>
            </div>
            <div className="space-y-2">
              <p className="text-sm text-white/60">{world.next.name} closes in</p>
              <DeadlineCountdown deadline={labels.nextDeadline} onDark />
            </div>
          </div>

          {/* Three cards fanned out, like the gameweek stat graphics */}
          <div className="relative mx-auto hidden h-[30rem] w-full max-w-xl sm:block">
            {featured.map((room, i) => (
              <div
                key={room.slug}
                className={cn(
                  "absolute top-1/2 w-60 -translate-y-1/2 transition duration-300 hover:z-20 hover:scale-[1.03]",
                  i === 0 && "left-0 z-0 -rotate-6",
                  i === 1 && "left-1/2 z-10 -translate-x-1/2 -translate-y-[54%]",
                  i === 2 && "right-0 z-0 rotate-6",
                )}
              >
                <RoomCard room={room} event={world.next.event} className="shadow-2xl shadow-black/40 ring-white/10" />
              </div>
            ))}
          </div>
          <div className="sm:hidden">
            <RoomCard room={featured[1]} event={world.next.event} className="shadow-2xl shadow-black/40" />
          </div>
        </div>

        {/* Numbers */}
        <div className="relative border-t border-white/10 bg-black/20">
          <dl className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 py-6 sm:grid-cols-4">
            {[
              ["Managers", ADMIN_STATIC.managers.toLocaleString("en-NG")],
              ["Prize pools this gameweek", formatNairaCompact(totalPool)],
              ["Rooms", "5"],
              ["Lowest entry", "₦500"],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-sm text-white/60">{label}</dt>
                <dd className="font-display text-2xl font-bold">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Winners ticker */}
      <div className="overflow-hidden border-b bg-ink py-3 text-ink-foreground" aria-label="Recent winners">
        <div className="animate-ticker flex w-max gap-8 pr-8 hover:[animation-play-state:paused]">
          {[...TICKER, ...TICKER].map((t, i) => (
            <span key={i} className="flex items-center gap-2 text-sm whitespace-nowrap" aria-hidden={i >= TICKER.length}>
              <TrophyIcon className="size-4 text-[#ff9558]" /> {t}
            </span>
          ))}
        </div>
      </div>

      {/* Rooms */}
      <section id="rooms" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="font-semibold text-primary">Five rooms</p>
            <h2 className="font-display text-4xl font-black tracking-tight">Pick your level</h2>
            <p className="max-w-xl text-muted-foreground">
              Same FPL team, five stakes. Enter one room or all of them; each gameweek is a fresh contest.
            </p>
          </div>
          <Link href="/rooms" className={cn(buttonVariants({ variant: "outline" }), "h-10 rounded-full px-4")}>
            All rooms <ArrowRightIcon />
          </Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {rooms.map((r) => (
            <RoomCard key={r.slug} room={r} event={world.next.event} />
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="border-y bg-card">
        <div className="mx-auto max-w-6xl px-4 py-20">
          <div className="mb-10 max-w-xl space-y-2">
            <p className="font-semibold text-primary">How it works</p>
            <h2 className="font-display text-4xl font-black tracking-tight">Three steps to the table</h2>
          </div>
          <ol className="grid gap-5 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.title} className="relative overflow-hidden rounded-2xl bg-background p-6 ring-1 ring-foreground/8">
                <span aria-hidden className="absolute top-3 right-5 font-display text-7xl leading-none font-black text-foreground/[0.07]">{i + 1}</span>
                <span className="flex size-11 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                  <s.icon className="size-5" />
                </span>
                <h3 className="mt-5 font-display text-xl font-bold">{s.title}</h3>
                <p className="mt-2 text-muted-foreground">{s.body}</p>
              </li>
            ))}
          </ol>
          <div className="mt-8">
            <Link href="/how-it-works" className="inline-flex items-center gap-1 font-semibold text-primary hover:underline">
              Read the full rules <ArrowRightIcon className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Top performers, in the stat-card style */}
      <section className="mx-auto max-w-6xl px-4 py-20">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="font-semibold text-orange-text">{performersName}</p>
            <h2 className="font-display text-4xl font-black tracking-tight">{performersLive ? "Top performers so far" : "Top performers"}</h2>
            <p className="max-w-xl text-muted-foreground">
              {top
                ? `The highest scorers in ${top.name}, straight from Fantasy Premier League, and how many FPL managers picked them.`
                : "FPL isn't answering right now, so these are sample players."}
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {performers.map((player, i) => (
            <PlayerCard key={player.id} player={player} index={i} highlightLabel="Selected by" highlightValue={`${player.ownedBy.toFixed(1)}%`} />
          ))}
        </div>
      </section>

      {/* Prize split */}
      <section className="mx-auto max-w-6xl px-4 pb-20">
        <div className="grid grid-cols-1 gap-8 overflow-hidden rounded-3xl bg-card p-6 ring-1 ring-foreground/8 sm:p-10 lg:grid-cols-2">
          <div className="space-y-4">
            <p className="font-semibold text-primary">The prize pool</p>
            <h2 className="font-display text-3xl font-black tracking-tight">Simple, equal prizes</h2>
            <p className="text-muted-foreground">
              40% of all entry fees go into the prize pool. The top 30% of the room, up to 10 managers, split it
              equally. If fewer than 3 managers join, everyone is refunded.
            </p>
            <ul className="space-y-2 text-sm">
              {[
                [BadgeCheckIcon, "Official FPL points only, settled after FPL confirms the gameweek"],
                [ZapIcon, "Prizes land in your wallet as soon as the room settles"],
                [ShieldCheckIcon, "Withdrawals checked against your bank account name"],
              ].map(([Icon, text]) => {
                const I = Icon as typeof BadgeCheckIcon;
                return (
                  <li key={text as string} className="flex items-start gap-2">
                    <I className="mt-0.5 size-4 shrink-0 text-primary" /> {text as string}
                  </li>
                );
              })}
            </ul>
          </div>
          <div className="space-y-4 rounded-2xl bg-muted/60 p-5">
            <p className="text-sm font-medium text-muted-foreground">Example: Amateur room, 100 managers</p>
            <div className="space-y-3">
              {[
                ["Entry fees", "100 × ₦1,000", formatNaira(100_000_00)],
                ["Prize pool (40%)", "Shared by the top 30, capped at 10", formatNaira(40_000_00)],
                ["Each winner gets", "Top 10 managers", formatNaira(4_000_00)],
              ].map(([label, hint, value], i) => (
                <div
                  key={label}
                  className={cn(
                    "flex items-center justify-between rounded-xl px-4 py-3",
                    i === 0 && "bg-card",
                    i === 1 && "bg-ink text-ink-foreground",
                    i === 2 && "bg-highlight",
                  )}
                >
                  <div>
                    <p className="font-semibold">{label}</p>
                    <p className={cn("text-xs", i === 1 ? "text-ink-muted" : i === 2 ? "text-[#06140c]/70" : "text-muted-foreground")}>
                      {hint}
                    </p>
                  </div>
                  <span className="font-display text-xl font-bold">{value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="scroll-mt-20 border-t bg-card">
        <div className="mx-auto grid grid-cols-1 max-w-6xl gap-10 px-4 py-20 lg:grid-cols-[1fr_1.6fr]">
          <div className="space-y-2">
            <p className="font-semibold text-primary">FAQ</p>
            <h2 className="font-display text-4xl font-black tracking-tight">Questions, answered</h2>
          </div>
          <div className="divide-y rounded-2xl bg-background ring-1 ring-foreground/8">
            {FAQ.map((f) => (
              <details key={f.q} className="group px-5 py-4 [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                  {f.q}
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground transition group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-2 text-muted-foreground">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Closing call to action */}
      <section className="bg-brand relative isolate overflow-hidden text-white">
        <WaveBackdrop lines={18} opacity={0.12} />
        <div className="relative mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 py-16 md:flex-row md:items-center">
          <div>
            <h2 className="font-display text-3xl font-black tracking-tight sm:text-4xl">
              {world.next.name} is <span className="text-[#ff9558]">waiting</span>.
            </h2>
            <p className="mt-2 text-white/70">Create your account and link your FPL team in under two minutes.</p>
          </div>
          <Link
            href="/auth/sign-up"
            className={cn(buttonVariants({ size: "lg" }), "h-12 rounded-full bg-orange px-6 text-base font-bold text-orange-foreground hover:bg-orange/90")}
          >
            Create free account <ArrowRightIcon />
          </Link>
        </div>
      </section>
    </>
  );
}
