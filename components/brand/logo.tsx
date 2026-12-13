import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

/** The round badge from the logo artwork (white disc, green 9 with the ball, orange leaf). */
export function LogoBadge({ size = 36, className }: { size?: number; className?: string }) {
  return (
    <Image
      src="/brand/logo-badge.png"
      alt=""
      width={size}
      height={size}
      priority
      className={cn("shrink-0 rounded-full shadow-sm ring-1 ring-black/10 dark:ring-white/15", className)}
    />
  );
}

/** "9ja Fantasy" in the logo's colours: green 9, ink "ja", orange "Fantasy". */
export function Wordmark({ className, onDark = false }: { className?: string; onDark?: boolean }) {
  return (
    <span className={cn("font-display font-extrabold tracking-tight", className)}>
      <span className={onDark ? "text-[#34b874]" : "text-primary"}>9</span>
      <span className={onDark ? "text-white" : "text-foreground"}>ja</span>{" "}
      <span className={onDark ? "text-[#ff9558]" : "text-orange-text"}>Fantasy</span>
    </span>
  );
}

export function Logo({
  href = "/",
  size = 36,
  onDark = false,
  className,
  wordmarkClassName,
}: {
  href?: string;
  size?: number;
  onDark?: boolean;
  className?: string;
  wordmarkClassName?: string;
}) {
  return (
    <Link href={href} className={cn("inline-flex items-center gap-2.5 rounded-full", className)} aria-label="9ja Fantasy home">
      <LogoBadge size={size} />
      <Wordmark onDark={onDark} className={cn("text-lg leading-none", wordmarkClassName)} />
    </Link>
  );
}
