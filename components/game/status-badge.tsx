import {
  BanIcon,
  CheckCircle2Icon,
  CircleDotIcon,
  ClockIcon,
  LockIcon,
  type LucideIcon,
  RadioIcon,
  TrophyIcon,
  XCircleIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type Status =
  | "open"
  | "locked"
  | "live"
  | "settled"
  | "cancelled"
  | "pending"
  | "approved"
  | "paid"
  | "rejected"
  | "failed"
  | "active"
  | "suspended"
  | "unverified"
  | "won";

// Status colour always comes with an icon and a word, never colour alone.
const STYLES: Record<Status, { label: string; icon: LucideIcon; className: string }> = {
  open: { label: "Open", icon: CircleDotIcon, className: "bg-primary/10 text-primary" },
  locked: { label: "Locked", icon: LockIcon, className: "bg-muted text-muted-foreground" },
  live: { label: "Live", icon: RadioIcon, className: "bg-orange/15 text-orange-text" },
  settled: { label: "Settled", icon: CheckCircle2Icon, className: "bg-muted text-foreground" },
  cancelled: { label: "Cancelled", icon: BanIcon, className: "bg-muted text-muted-foreground" },
  pending: { label: "Pending", icon: ClockIcon, className: "bg-warning/15 text-orange-text" },
  approved: { label: "Approved", icon: CheckCircle2Icon, className: "bg-primary/10 text-primary" },
  paid: { label: "Paid", icon: CheckCircle2Icon, className: "bg-primary/10 text-primary" },
  rejected: { label: "Rejected", icon: XCircleIcon, className: "bg-destructive/10 text-destructive" },
  failed: { label: "Failed", icon: XCircleIcon, className: "bg-destructive/10 text-destructive" },
  active: { label: "Active", icon: CheckCircle2Icon, className: "bg-primary/10 text-primary" },
  suspended: { label: "Suspended", icon: BanIcon, className: "bg-destructive/10 text-destructive" },
  unverified: { label: "Unverified", icon: ClockIcon, className: "bg-muted text-muted-foreground" },
  won: { label: "Won", icon: TrophyIcon, className: "bg-primary/10 text-primary" },
};

export function StatusBadge({ status, label, className }: { status: Status; label?: string; className?: string }) {
  const s = STYLES[status];
  const Icon = s.icon;
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center gap-1 rounded-full px-2 text-xs font-semibold whitespace-nowrap",
        s.className,
        className,
      )}
    >
      <Icon className={cn("size-3.5", status === "live" && "animate-pulse")} />
      {label ?? s.label}
    </span>
  );
}
