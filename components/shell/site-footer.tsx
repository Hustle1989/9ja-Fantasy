import Link from "next/link";
import { LogoBadge, Wordmark } from "@/components/brand/logo";

const COLUMNS = [
  {
    title: "Play",
    links: [
      { href: "/rooms", label: "Rooms" },
      { href: "/how-it-works", label: "How it works" },
      { href: "/dashboard", label: "Dashboard" },
      { href: "/wallet", label: "Wallet" },
    ],
  },
  {
    title: "Account",
    links: [
      { href: "/auth/sign-up", label: "Create account" },
      { href: "/auth/sign-in", label: "Sign in" },
      { href: "/onboarding/fpl", label: "Link FPL team" },
      { href: "/profile", label: "Profile" },
    ],
  },
  {
    title: "Legal",
    links: [
      { href: "/terms", label: "Terms" },
      { href: "/privacy", label: "Privacy" },
      { href: "/responsible-play", label: "Responsible play" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t bg-card">
      <div className="mx-auto grid grid-cols-1 max-w-6xl gap-10 px-4 py-12 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="space-y-3">
          <div className="flex items-center gap-2.5">
            <LogoBadge size={40} />
            <Wordmark className="text-xl" />
          </div>
          <p className="max-w-xs text-sm text-muted-foreground">
            Play your Fantasy Premier League team in gameweek rooms and win from the prize pool.
          </p>
          <p className="inline-flex items-center gap-2 rounded-full bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground">
            <span className="flex size-5 items-center justify-center rounded-full bg-foreground text-[10px] text-background">18+</span>
            Play responsibly
          </p>
        </div>
        {COLUMNS.map((c) => (
          <div key={c.title}>
            <p className="mb-3 text-sm font-semibold">{c.title}</p>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {c.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="hover:text-foreground">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 9ja Fantasy. Not affiliated with the Premier League or Fantasy Premier League.</p>
          <p>Design preview · sample data, nothing is saved or charged.</p>
        </div>
      </div>
    </footer>
  );
}
