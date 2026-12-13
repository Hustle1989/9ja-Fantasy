import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { GlowBlobs, WaveBackdrop } from "@/components/brand/wave-backdrop";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function NotFound() {
  return (
    <div className="bg-brand relative isolate flex min-h-dvh flex-col overflow-hidden text-white">
      <GlowBlobs />
      <WaveBackdrop lines={24} opacity={0.12} />
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center px-4">
        <Logo onDark />
      </div>
      <div className="relative flex flex-1 flex-col items-center justify-center px-4 text-center">
        <p className="font-display text-[7rem] leading-none font-black tracking-tighter text-white/90 sm:text-[10rem]">
          4<span className="text-[#ff9558]">0</span>4
        </p>
        <h1 className="mt-2 font-display text-3xl font-extrabold">Offside!</h1>
        <p className="mt-2 max-w-sm text-white/70">That page isn&apos;t on the pitch. It may have moved, or the link is wrong.</p>
        <div className="mt-8 flex gap-3">
          <Link href="/" className={cn(buttonVariants(), "h-11 rounded-full bg-orange px-5 font-bold text-orange-foreground hover:bg-orange/90")}>
            Back home
          </Link>
          <Link
            href="/dashboard"
            className={cn(buttonVariants({ variant: "outline" }), "h-11 rounded-full border-white/25 bg-white/5 px-5 text-white hover:bg-white/15 hover:text-white dark:bg-white/5")}
          >
            Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
