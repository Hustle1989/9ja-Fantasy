import { CheckIcon } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { GlowBlobs, WaveBackdrop } from "@/components/brand/wave-backdrop";
import { ThemeToggle } from "@/components/theme-toggle";
import { prizeInfo, ROOMS } from "@/lib/demo/data";
import { formatNaira } from "@/lib/money";

const POINTS = [
  "Bring the FPL team you already manage",
  "Five rooms from ₦500 to ₦10,000",
  "Top 30% of each room share the prize pool",
];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  const pro = ROOMS.find((r) => r.slug === "pro")!;
  const { prizePoolKobo } = prizeInfo(pro.feeKobo, pro.next.entrants);
  return (
    <div className="grid grid-cols-1 min-h-dvh lg:grid-cols-[1.05fr_1fr]">
      {/* Brand panel */}
      <aside className="bg-brand relative isolate hidden flex-col justify-between overflow-hidden p-10 text-white lg:flex">
        <GlowBlobs />
        <WaveBackdrop lines={22} opacity={0.14} />
        <Logo onDark size={44} wordmarkClassName="text-2xl" />
        <div className="relative max-w-md space-y-6">
          <h2 className="font-display text-4xl leading-[1.05] font-black tracking-tight xl:text-5xl">
            Your FPL team.
            <br />
            <span className="text-[#ff9558]">Real prizes.</span> Every gameweek.
          </h2>
          <ul className="space-y-3">
            {POINTS.map((p) => (
              <li key={p} className="flex items-center gap-3 text-white/85">
                <span className="flex size-6 items-center justify-center rounded-full bg-white/15">
                  <CheckIcon className="size-3.5" />
                </span>
                {p}
              </li>
            ))}
          </ul>
        </div>
        {/* A mini stat card in the style of the brand cards */}
        <div className="relative w-72 overflow-hidden rounded-2xl bg-white text-[#0a100c] shadow-2xl">
          <div className="px-4 pt-3 pb-2.5">
            <p className="font-display text-lg leading-tight">
              <span className="font-normal">This week in </span>
              <span className="font-extrabold">Pro</span>
            </p>
            <p className="text-sm text-[#56635a]">{pro.next.entrants.toLocaleString("en-NG")} managers so far</p>
          </div>
          <div className="flex items-center justify-between bg-[#0b2618] px-4 py-2.5 text-white">
            <span className="text-sm text-[#a9c2b3]">Prize pool</span>
            <span className="font-display text-lg font-bold">{formatNaira(prizePoolKobo)}</span>
          </div>
          <div className="bg-highlight flex items-center justify-between px-4 py-2.5">
            <span className="text-sm font-medium">Entry</span>
            <span className="font-display font-bold">{formatNaira(pro.feeKobo)}</span>
          </div>
        </div>
      </aside>

      {/* Form side */}
      <div className="flex flex-col">
        <div className="flex h-16 items-center justify-between px-4 sm:px-8">
          <Logo className="lg:invisible" />
          <div className="flex items-center gap-1">
            <Link href="/" className="rounded-full px-3 py-1.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground">
              Back to site
            </Link>
            <ThemeToggle className="rounded-full" />
          </div>
        </div>
        <div className="flex flex-1 items-center justify-center px-4 py-10 sm:px-8">
          <div className="w-full max-w-sm">{children}</div>
        </div>
        <p className="px-4 pb-6 text-center text-xs text-muted-foreground sm:px-8">
          Design preview: forms don&apos;t create accounts or send codes. 18+ only.
        </p>
      </div>
    </div>
  );
}
