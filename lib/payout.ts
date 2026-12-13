// Prize rules (copied onto every contest when it opens):
// - payout_bps of the pool is paid out (4000 = 40%); the platform keeps the rest.
// - The top paid_fraction_bps of entrants win (3000 = 30%), at least 1, at most max_winners.
// - Every winning slot is worth the same. Entrants tied across the cut-off share the slots
//   they occupy equally. Kobo left over from rounding stays with the platform.

export type PayoutRules = {
  pool_kobo: number;
  payout_bps: number;
  paid_fraction_bps: number;
  max_winners: number;
};

export type Scored = { id: string; points: number };
export type Placed = { id: string; points: number; rank: number; prize_kobo: number };

export function winnerSlots(entrants: number, paidFractionBps: number, maxWinners: number): number {
  if (entrants <= 0) return 0;
  return Math.min(maxWinners, entrants, Math.max(1, Math.floor((entrants * paidFractionBps) / 10_000)));
}

export function prizePoolKobo(poolKobo: number, payoutBps: number): number {
  return Math.floor((poolKobo * payoutBps) / 10_000);
}

/**
 * Ranks entries by points (highest first; equal points share a rank, "1, 2, 2, 4")
 * and works out each entry's prize. Input order breaks display ties only.
 */
export function computePayouts(entries: Scored[], rules: PayoutRules): Placed[] {
  for (const e of entries) {
    if (!Number.isInteger(e.points)) throw new Error(`Points must be whole numbers (entry ${e.id})`);
  }
  const sorted = entries.map((e, i) => ({ ...e, i })).sort((a, b) => b.points - a.points || a.i - b.i);
  const slots = winnerSlots(sorted.length, rules.paid_fraction_bps, rules.max_winners);
  const perSlot = slots > 0 ? Math.floor(prizePoolKobo(rules.pool_kobo, rules.payout_bps) / slots) : 0;

  const placed: Placed[] = [];
  let start = 0;
  while (start < sorted.length) {
    let end = start;
    while (end < sorted.length && sorted[end].points === sorted[start].points) end++;
    const groupSize = end - start;
    const slotsInGroup = Math.max(0, Math.min(end, slots) - start);
    const each = slotsInGroup > 0 ? Math.floor((perSlot * slotsInGroup) / groupSize) : 0;
    for (let k = start; k < end; k++) {
      placed.push({ id: sorted[k].id, points: sorted[k].points, rank: start + 1, prize_kobo: each });
    }
    start = end;
  }
  return placed;
}
