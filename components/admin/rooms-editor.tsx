"use client";

import { InfoIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { ROOM_THEME } from "@/components/game/room-theme";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { prizeInfo, ROOMS } from "@/lib/demo/data";
import { formatNaira } from "@/lib/money";

export function RoomsEditor() {
  const [rooms, setRooms] = useState(ROOMS.map((r) => ({ ...r, fee: String(r.feeKobo / 100), active: true })));
  const dirty = rooms.some((r, i) => Number(r.fee) * 100 !== ROOMS[i].feeKobo || !r.active);

  function update(slug: string, patch: Partial<(typeof rooms)[number]>) {
    setRooms((list) => list.map((r) => (r.slug === slug ? { ...r, ...patch } : r)));
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Rooms"
        description="Fee changes apply from the next contest that opens. Running contests keep the fee they opened with."
        actions={
          <Button disabled={!dirty} className="h-9 rounded-full px-4 font-bold" onClick={() => toast.success("Rooms saved", { description: "Preview only, nothing was stored." })}>
            Save changes
          </Button>
        }
      />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {rooms.map((r) => {
          const fee = Math.max(0, Number(r.fee) || 0) * 100;
          const p = prizeInfo(fee, r.next.entrants);
          return (
            <div key={r.slug} className="overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/8">
              <div className="flex items-center gap-3 p-4">
                <span className="size-11 rounded-xl" style={{ backgroundImage: ROOM_THEME[r.slug].cover }} />
                <div className="flex-1">
                  <p className="font-display text-lg font-bold">{r.name}</p>
                  <p className="text-xs text-muted-foreground">/{r.slug} · level {ROOM_THEME[r.slug].level}</p>
                </div>
                <label className="flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground">{r.active ? "Active" : "Paused"}</span>
                  <Switch checked={r.active} onCheckedChange={(v) => update(r.slug, { active: Boolean(v) })} aria-label={`${r.name} active`} />
                </label>
              </div>
              <div className="space-y-1.5 px-4 pb-4">
                <Label htmlFor={`fee-${r.slug}`}>Entry fee (₦)</Label>
                <Input
                  id={`fee-${r.slug}`}
                  inputMode="numeric"
                  value={r.fee}
                  onChange={(e) => update(r.slug, { fee: e.target.value.replace(/[^\d]/g, "") })}
                  className="h-11 rounded-xl font-display text-lg font-semibold"
                />
              </div>
              <div className="flex items-center justify-between bg-ink px-4 py-2.5 text-sm text-ink-foreground">
                <span className="text-ink-muted">At {r.next.entrants.toLocaleString("en-NG")} managers</span>
                <span className="font-semibold">{formatNaira(p.prizePoolKobo)} pool</span>
              </div>
              <div className="bg-highlight flex items-center justify-between px-4 py-2.5 text-sm">
                <span>Top {p.winners} win</span>
                <span className="font-semibold">{formatNaira(p.perWinnerKobo)} each</span>
              </div>
            </div>
          );
        })}
      </div>
      <p className="flex items-start gap-2 text-sm text-muted-foreground">
        <InfoIcon className="mt-0.5 size-4 shrink-0" />
        Pausing a room stops new contests from opening. A contest that&apos;s already open runs to the end.
      </p>
    </div>
  );
}
