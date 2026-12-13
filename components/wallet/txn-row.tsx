import { ArrowDownLeftIcon, ArrowUpRightIcon, DoorOpenIcon, type LucideIcon, RotateCcwIcon, TrophyIcon } from "lucide-react";
import { StatusBadge } from "@/components/game/status-badge";
import type { Txn } from "@/lib/demo/data";
import { formatDateTime } from "@/lib/format";
import { formatNaira } from "@/lib/money";
import { cn } from "@/lib/utils";

const ICONS: Record<Txn["type"], { icon: LucideIcon; className: string }> = {
  deposit: { icon: ArrowDownLeftIcon, className: "bg-primary/12 text-primary" },
  entry_fee: { icon: DoorOpenIcon, className: "bg-muted text-muted-foreground" },
  prize: { icon: TrophyIcon, className: "bg-orange/15 text-orange-text" },
  refund: { icon: RotateCcwIcon, className: "bg-primary/12 text-primary" },
  withdrawal: { icon: ArrowUpRightIcon, className: "bg-ink text-ink-foreground" },
};

export function TxnRow({ txn, compact = false }: { txn: Txn; compact?: boolean }) {
  const { icon: Icon, className } = ICONS[txn.type];
  const credit = txn.amountKobo > 0;
  return (
    <li className={cn("flex items-center gap-3 px-4", compact ? "py-3" : "py-3.5")}>
      <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-full", className)}>
        <Icon className="size-4" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-2 font-medium">
          {txn.title}
          {!compact && txn.status && txn.status !== "paid" && <StatusBadge status={txn.status} />}
        </p>
        <p className="truncate text-sm text-muted-foreground">
          {txn.detail}
          {compact ? "" : ` · ${formatDateTime(new Date(txn.date))}`}
        </p>
      </div>
      <span className={cn("font-display font-semibold whitespace-nowrap tabular-nums", credit && "text-primary")}>
        {credit ? "+" : "−"}
        {formatNaira(Math.abs(txn.amountKobo))}
      </span>
    </li>
  );
}
