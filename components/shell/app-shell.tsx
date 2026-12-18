"use client";

import {
  BellIcon,
  DoorOpenIcon,
  LayoutDashboardIcon,
  PlusIcon,
  ShirtIcon,
  ShieldCheckIcon,
  UserIcon,
  WalletIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Logo, LogoBadge } from "@/components/brand/logo";
import { WaveBackdrop } from "@/components/brand/wave-backdrop";
import { DeadlineText } from "@/components/game/deadline";
import { UserMenu } from "@/components/shell/user-menu";
import { ThemeToggle } from "@/components/theme-toggle";
import { formatNaira } from "@/lib/money";
import type { ShellInfo } from "@/lib/preview-types";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/dashboard", label: "Dashboard", short: "Home", icon: LayoutDashboardIcon },
  { href: "/rooms", label: "Rooms", short: "Rooms", icon: DoorOpenIcon },
  { href: "/my-team", label: "My team", short: "Team", icon: ShirtIcon },
  { href: "/wallet", label: "Wallet", short: "Wallet", icon: WalletIcon },
  { href: "/profile", label: "Profile", short: "Profile", icon: UserIcon },
];

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AppShell({ children, shell }: { children: ReactNode; shell: ShellInfo }) {
  const pathname = usePathname();
  const { unread } = shell;
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[16.5rem_1fr]">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-dvh flex-col border-r bg-sidebar lg:flex">
        <div className="flex h-16 items-center px-5">
          <Logo href="/dashboard" />
        </div>
        <nav className="flex flex-col gap-0.5 px-3 py-2" aria-label="App">
          {[...NAV.slice(0, 4), { href: "/notifications", label: "Notifications", short: "", icon: BellIcon }, NAV[4]].map((n) => {
            const active = isActive(pathname, n.href);
            const Icon = n.icon;
            return (
              <Link
                key={n.href}
                href={n.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                  active
                    ? "bg-primary text-primary-foreground shadow-sm shadow-primary/30"
                    : "text-muted-foreground hover:bg-sidebar-accent hover:text-foreground",
                )}
              >
                <Icon className="size-[18px]" />
                {n.label}
                {n.href === "/notifications" && unread > 0 && (
                  <span
                    className={cn(
                      "ml-auto rounded-full px-1.5 text-[11px] font-bold",
                      active ? "bg-white/20" : "bg-orange text-orange-foreground",
                    )}
                  >
                    {unread}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto space-y-3 p-3">
          <div className="bg-brand relative isolate overflow-hidden rounded-2xl p-4 text-white">
            <WaveBackdrop seed={4} opacity={0.15} />
            <p className="text-xs font-medium tracking-wider text-white/70 uppercase">{shell.nextName} deadline</p>
            <DeadlineText deadline={shell.nextDeadline} withRelative={false} className="mt-1 block font-display text-sm font-semibold" />
            <Link
              href="/rooms"
              className="mt-3 inline-flex h-8 items-center gap-1 rounded-full bg-orange px-3 text-xs font-bold text-orange-foreground hover:bg-orange/90"
            >
              Join a room
            </Link>
          </div>
          <Link
            href="/admin"
            className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-muted-foreground hover:bg-sidebar-accent hover:text-foreground"
          >
            <ShieldCheckIcon className="size-4" /> Admin console
          </Link>
        </div>
      </aside>

      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-30 border-b bg-background/85 backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-4 lg:px-8">
            <Link href="/dashboard" className="lg:hidden" aria-label="9ja Fantasy home">
              <LogoBadge size={34} />
            </Link>
            <div className="hidden items-center gap-2 lg:flex">
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold",
                  shell.phase === "live" ? "bg-orange/15 text-orange-text" : "bg-primary/10 text-primary",
                )}
              >
                <span className={cn("size-1.5 rounded-full", shell.phase === "live" ? "animate-pulse bg-orange" : "bg-primary")} />
                {shell.chip}
              </span>
              <span className="rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">
                {shell.source === "fpl" ? "Preview · live FPL data, sample rooms" : "Preview · FPL unreachable, sample data"}
              </span>
            </div>
            <div className="ml-auto flex items-center gap-1">
              <Link
                href="/wallet"
                className="mr-1 inline-flex h-9 items-center gap-1.5 rounded-full bg-ink pr-1 pl-3 text-sm font-semibold text-ink-foreground"
                aria-label={`Wallet balance ${formatNaira(shell.balanceKobo)}. Top up`}
              >
                {formatNaira(shell.balanceKobo)}
                <span className="flex size-7 items-center justify-center rounded-full bg-orange text-orange-foreground">
                  <PlusIcon className="size-4" />
                </span>
              </Link>
              <Link
                href="/notifications"
                className="relative inline-flex size-9 items-center justify-center rounded-full hover:bg-muted"
                aria-label={`Notifications, ${unread} unread`}
              >
                <BellIcon className="size-[18px]" />
                {unread > 0 && <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-orange ring-2 ring-background" />}
              </Link>
              <ThemeToggle className="hidden rounded-full sm:inline-flex" />
              <UserMenu team={shell.team} />
            </div>
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-28 lg:px-8 lg:pb-12">{children}</main>
      </div>

      {/* Mobile bottom navigation */}
      <nav
        className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
        aria-label="App"
      >
        <div className="mx-auto grid max-w-md grid-cols-5">
          {NAV.map((n) => {
            const active = isActive(pathname, n.href);
            const Icon = n.icon;
            return (
              <Link
                key={n.href}
                href={n.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium",
                  active ? "text-primary" : "text-muted-foreground",
                )}
              >
                <span className={cn("flex h-7 w-12 items-center justify-center rounded-full transition", active && "bg-primary/12")}>
                  <Icon className="size-5" />
                </span>
                {n.short}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
