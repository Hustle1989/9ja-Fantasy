"use client";

import { MenuIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Logo } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button, buttonVariants } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/#rooms", label: "Rooms" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/#faq", label: "FAQ" },
  { href: "/responsible-play", label: "Responsible play" },
];

/** Marketing header. On the home page it sits transparent on top of the dark hero. */
export function SiteHeader() {
  const pathname = usePathname();
  const overlay = pathname === "/";
  const [open, setOpen] = useState(false);
  return (
    <header
      className={cn(
        "z-40 w-full",
        overlay ? "absolute inset-x-0 top-0" : "sticky top-0 border-b bg-background/85 backdrop-blur-md",
      )}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4">
        <Logo onDark={overlay} />
        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={cn(
                "rounded-full px-3 py-1.5 text-sm font-medium transition",
                overlay ? "text-white/80 hover:bg-white/10 hover:text-white" : "text-muted-foreground hover:bg-muted hover:text-foreground",
                pathname === n.href && (overlay ? "text-white" : "text-foreground"),
              )}
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1.5">
          <ThemeToggle onDark={overlay} />
          <Link
            href="/auth/sign-in"
            className={cn(
              buttonVariants({ variant: "ghost" }),
              "hidden h-9 rounded-full px-4 sm:inline-flex",
              overlay && "text-white hover:bg-white/10 hover:text-white",
            )}
          >
            Sign in
          </Link>
          <Link
            href="/auth/sign-up"
            className={cn(
              buttonVariants(),
              "hidden h-9 rounded-full px-4 font-semibold sm:inline-flex",
              overlay && "bg-orange text-orange-foreground hover:bg-orange/90",
            )}
          >
            Get started
          </Link>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  className={cn("md:hidden", overlay && "text-white hover:bg-white/10 hover:text-white")}
                  aria-label="Open menu"
                />
              }
            >
              <MenuIcon />
            </SheetTrigger>
            <SheetContent side="right" className="w-72">
              <SheetHeader>
                <SheetTitle className="sr-only">Menu</SheetTitle>
                <Logo />
              </SheetHeader>
              <nav className="flex flex-col gap-1 px-4" aria-label="Mobile">
                {NAV.map((n) => (
                  <Link
                    key={n.href}
                    href={n.href}
                    onClick={() => setOpen(false)}
                    className="rounded-lg px-3 py-2.5 font-medium hover:bg-muted"
                  >
                    {n.label}
                  </Link>
                ))}
              </nav>
              <div className="mt-auto flex flex-col gap-2 p-4">
                <Link href="/auth/sign-up" className={cn(buttonVariants(), "h-10 rounded-full font-semibold")}>
                  Get started
                </Link>
                <Link href="/auth/sign-in" className={cn(buttonVariants({ variant: "outline" }), "h-10 rounded-full")}>
                  Sign in
                </Link>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
