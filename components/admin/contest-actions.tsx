"use client";

import { BanIcon, RefreshCwIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { formatNaira } from "@/lib/money";

export function ContestActions({
  label,
  status,
  entrants,
  poolKobo,
}: {
  label: string;
  status: "open" | "locked" | "live" | "settled" | "cancelled";
  entrants: number;
  poolKobo: number;
}) {
  const [dialog, setDialog] = useState<"cancel" | "resettle" | null>(null);
  const canCancel = status === "open" || status === "locked" || status === "live";
  const canResettle = status === "settled";

  return (
    <>
      <div className="flex flex-wrap gap-2">
        {canResettle && (
          <Button variant="outline" className="h-9 rounded-full" onClick={() => setDialog("resettle")}>
            <RefreshCwIcon /> Re-settle
          </Button>
        )}
        {canCancel && (
          <Button variant="destructive" className="h-9 rounded-full" onClick={() => setDialog("cancel")}>
            <BanIcon /> Cancel and refund
          </Button>
        )}
      </div>

      <Dialog open={dialog !== null} onOpenChange={(o) => !o && setDialog(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display text-xl">{dialog === "cancel" ? `Cancel ${label}?` : `Re-settle ${label}?`}</DialogTitle>
            <DialogDescription>
              {dialog === "cancel"
                ? `All ${entrants.toLocaleString("en-NG")} entries are refunded, ${formatNaira(poolKobo)} in total. This can't be undone.`
                : "Points are fetched again from FPL and prizes recalculated. Prize differences are added or taken back as wallet adjustments, never paid twice."}
            </DialogDescription>
          </DialogHeader>
          <Textarea placeholder="Reason, kept in the audit log" className="min-h-20 rounded-xl" />
          <DialogFooter>
            <DialogClose render={<Button variant="outline" className="h-10 rounded-xl" />}>Back</DialogClose>
            <Button
              variant={dialog === "cancel" ? "destructive" : "default"}
              className="h-10 rounded-xl font-bold"
              onClick={() => {
                setDialog(null);
                toast.success(dialog === "cancel" ? `${label} cancelled, entries refunded` : `${label} re-settled, no prize changes`, {
                  description: "Preview only. Nothing changed.",
                });
              }}
            >
              {dialog === "cancel" ? "Cancel contest" : "Re-settle"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
