// Display helpers. Times are shown in West Africa Time, whatever the server's clock zone.
const TZ = "Africa/Lagos";

const deadlineFmt = new Intl.DateTimeFormat("en-NG", {
  timeZone: TZ,
  weekday: "short",
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
});
const dateFmt = new Intl.DateTimeFormat("en-NG", { timeZone: TZ, day: "numeric", month: "short", year: "numeric" });
const dateTimeFmt = new Intl.DateTimeFormat("en-NG", {
  timeZone: TZ,
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
});

/** "Sat, 19 Dec, 12:00 pm WAT" */
export const formatDeadline = (d: Date) => `${deadlineFmt.format(d)} WAT`;
export const formatDate = (d: Date) => dateFmt.format(d);
export const formatDateTime = (d: Date) => dateTimeFmt.format(d);

/** "in 5 days", "in 3 hours", "in 12 minutes", "now" */
export function timeUntil(d: Date, now = new Date()): string {
  const mins = Math.round((d.getTime() - now.getTime()) / 60_000);
  if (mins <= 0) return "now";
  if (mins < 60) return `in ${mins} minute${mins === 1 ? "" : "s"}`;
  const hours = Math.round(mins / 60);
  if (hours < 48) return `in ${hours} hour${hours === 1 ? "" : "s"}`;
  const days = Math.round(hours / 24);
  return `in ${days} days`;
}

export const LEDGER_LABELS: Record<string, string> = {
  deposit: "Top-up",
  entry_fee: "Room entry",
  prize: "Prize",
  refund: "Refund",
  withdrawal: "Withdrawal",
  withdrawal_reversal: "Withdrawal returned",
  adjustment: "Adjustment",
};

/** Whole years between a YYYY-MM-DD birth date and today in Lagos. */
export function ageOn(dob: string, today = new Date()): number {
  const [y, m, d] = dob.split("-").map(Number);
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" })
    .format(today)
    .split("-")
    .map(Number);
  let age = parts[0] - y;
  if (parts[1] < m || (parts[1] === m && parts[2] < d)) age--;
  return age;
}
