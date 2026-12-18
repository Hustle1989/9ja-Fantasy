"use client";

import { ArrowLeftIcon, BanknoteIcon, DoorOpenIcon, LayoutGridIcon, MenuIcon, TrophyIcon, UsersIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { type ReactNode, useState } from "react";
import { LogoBadge, Wordmark } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { ADMIN_STATIC } from "@/lib/demo/data";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/admin", label: "Overview", icon: LayoutGridIcon, exact: true },
  { href: "/admin/withdrawals", label: "Withdrawals", icon: BanknoteIcon, badge: ADMIN_STATIC.pendingWithdrawals },
  { href: "/admin/rooms", label: "Rooms", icon: DoorOpenIcon },
  { href: "/admin/contests", label: "Contests", icon: TrophyIcon },
  { href: "/admin/users", label: "Users", icon: UsersIcon },
];

function SideNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <div className="flex h-full flex-col bg-[#07110b] text-white">
      <div className="flex h-16 items-center gap-2.5 px-5">
        <LogoBadge size={32} />
        <div className="leading-tight">
          <Wordmark onDark className="text-base" />
          <p className="text-[11px] font-medium tracking-wider text-white/50 uppercase">Admin</p>
        </div>
      </div>
      <nav className="flex flex-col gap-0.5 px-3 py-2" aria-label="Admin">
        {NAV.map((n) => {
          const active = n.exact ? pathname === n.href : pathname === n.href || pathname.startsWith(`${n.href}/`);
          const Icon = n.icon;
          return (
            <Link
              key={n.href}
              href={n.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                active ? "bg-white/10 text-white" : "text-white/65 hover:bg-white/5 hover:text-white",
              )}
            >
              <Icon className={cn("size-[18px]", active && "text-[#34b874]")} />
              {n.label}
              {n.badge ? (
                <span className="ml-auto rounded-full bg-orange px-1.5 text-[11px] font-bold text-orange-foreground">{n.badge}</span>
              ) : null}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto p-3">
        <Link
          href="/dashboard"
          onClick={onNavigate}
          className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-white/65 hover:bg-white/5 hover:text-white"
        >
          <ArrowLeftIcon className="size-4" /> Back to the app
        </Link>
      </div>
    </div>
  );
}

export function AdminShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[15.5rem_1fr]">
      <aside className="sticky top-0 hidden h-dvh lg:block">
        <SideNav />
      </aside>
      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-30 border-b bg-background/85 backdrop-blur-md">
          <div className="flex h-16 items-center gap-2 px-4 lg:px-8">
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger render={<Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open admin menu" />}>
                <MenuIcon />
              </SheetTrigger>
              <SheetContent side="left" className="w-64 border-none p-0" showCloseButton={false}>
                <SheetTitle className="sr-only">Admin menu</SheetTitle>
                <SideNav onNavigate={() => setOpen(false)} />
              </SheetContent>
            </Sheet>
            <p className="font-display font-semibold">Operations</p>
            <span className="hidden rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground sm:inline">
              Design preview · actions only change this page
            </span>
            <div className="ml-auto flex items-center gap-1">
              <ThemeToggle className="rounded-full" />
              <span className="ml-1 flex size-9 items-center justify-center rounded-full bg-ink text-xs font-bold text-ink-foreground">
                OA
              </span>
            </div>
          </div>
        </header>
        <main className="w-full flex-1 px-4 py-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
