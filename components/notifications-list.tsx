"use client";

import { BellIcon, CheckCheckIcon, ClockIcon, type LucideIcon, RotateCcwIcon, TrophyIcon, WalletIcon } from "lucide-react";
import { useState } from "react";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import type { Notice } from "@/lib/demo/data";
import { formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";

const KIND: Record<Notice["kind"], { icon: LucideIcon; className: string }> = {
  prize: { icon: TrophyIcon, className: "bg-orange/15 text-orange-text" },
  deadline: { icon: ClockIcon, className: "bg-primary/12 text-primary" },
  wallet: { icon: WalletIcon, className: "bg-ink text-ink-foreground" },
  refund: { icon: RotateCcwIcon, className: "bg-primary/12 text-primary" },
  system: { icon: BellIcon, className: "bg-muted text-muted-foreground" },
};

export function NotificationsList({ notices }: { notices: Notice[] }) {
  const [items, setItems] = useState(notices);
  const unread = items.filter((n) => n.unread).length;
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        title="Notifications"
        description={unread ? `${unread} unread` : "You're all caught up"}
        actions={
          <Button
            variant="outline"
            className="h-9 rounded-full"
            disabled={!unread}
            onClick={() => setItems((list) => list.map((n) => ({ ...n, unread: false })))}
          >
            <CheckCheckIcon /> Mark all read
          </Button>
        }
      />
      <ul className="divide-y overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/8">
        {items.map((n) => {
          const { icon: Icon, className } = KIND[n.kind];
          return (
            <li key={n.id}>
              <button
                type="button"
                onClick={() => setItems((list) => list.map((x) => (x.id === n.id ? { ...x, unread: false } : x)))}
                className={cn("flex w-full items-start gap-3 px-4 py-4 text-left transition hover:bg-muted/50", n.unread && "bg-primary/4")}
              >
                <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-full", className)}>
                  <Icon className="size-[18px]" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className={cn("font-medium", n.unread && "font-semibold")}>{n.title}</p>
                  <p className="text-sm text-muted-foreground">{n.body}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{formatDateTime(new Date(n.date))}</p>
                </div>
                {n.unread && <span className="mt-2 size-2.5 shrink-0 rounded-full bg-orange" aria-label="Unread" />}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
