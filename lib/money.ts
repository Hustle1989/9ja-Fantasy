// All money is integer kobo (₦1 = 100 kobo). Convert only at the edges (forms and display).

export const KOBO_PER_NAIRA = 100;

export function nairaToKobo(naira: number): number {
  if (!Number.isFinite(naira)) throw new Error("Invalid amount");
  return Math.round(naira * KOBO_PER_NAIRA);
}

const whole = new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 });
const exact = new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", minimumFractionDigits: 2 });
const compact = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  notation: "compact",
  maximumFractionDigits: 1,
});

/** ₦2,500 for whole naira, ₦666.67 when there are kobo. */
export function formatNaira(kobo: number): string {
  if (!Number.isInteger(kobo)) throw new Error("Kobo amounts must be integers");
  return kobo % KOBO_PER_NAIRA === 0 ? whole.format(kobo / KOBO_PER_NAIRA) : exact.format(kobo / KOBO_PER_NAIRA);
}

/** ₦4.2M, ₦850K, ₦500: for headline figures where the exact kobo doesn't matter. */
export function formatNairaCompact(kobo: number): string {
  const naira = kobo / KOBO_PER_NAIRA;
  return naira < 10_000 ? whole.format(Math.round(naira)) : compact.format(naira);
}
