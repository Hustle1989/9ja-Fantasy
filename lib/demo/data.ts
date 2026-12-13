// Sample data for the UI design preview. Nothing here touches the database, auth or
// payments. Player and club names come from a snapshot of the 2026/27 FPL season;
// every number, manager and team name is made up.
import { winnerSlots } from "@/lib/payout";
import { ROOM_DEFAULTS, type RoomSlug } from "@/lib/rooms";

// ---------- Deterministic randomness (same output on server and client) ----------

function seeded(seed: string) {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
  let a = (h << 13) | (h >>> 19);
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- Clubs and players ----------

export type Kit = { body: string; sleeves: string; stripes?: string; trim: string };
export type Club = { short: string; name: string; kit: Kit };

export const CLUBS: Record<string, Club> = {
  ARS: { short: "ARS", name: "Arsenal", kit: { body: "#DB0007", sleeves: "#FFFFFF", trim: "#FFFFFF" } },
  AVL: { short: "AVL", name: "Aston Villa", kit: { body: "#670E36", sleeves: "#95BFE5", trim: "#95BFE5" } },
  BOU: { short: "BOU", name: "Bournemouth", kit: { body: "#DA291C", sleeves: "#111111", stripes: "#111111", trim: "#111111" } },
  BRE: { short: "BRE", name: "Brentford", kit: { body: "#E30613", sleeves: "#E30613", stripes: "#FFFFFF", trim: "#111111" } },
  BHA: { short: "BHA", name: "Brighton", kit: { body: "#0057B8", sleeves: "#0057B8", stripes: "#FFFFFF", trim: "#FFFFFF" } },
  CHE: { short: "CHE", name: "Chelsea", kit: { body: "#034694", sleeves: "#034694", trim: "#FFFFFF" } },
  COV: { short: "COV", name: "Coventry City", kit: { body: "#74B4E4", sleeves: "#74B4E4", trim: "#FFFFFF" } },
  CRY: { short: "CRY", name: "Crystal Palace", kit: { body: "#1B458F", sleeves: "#C4122E", stripes: "#C4122E", trim: "#C4122E" } },
  EVE: { short: "EVE", name: "Everton", kit: { body: "#003399", sleeves: "#003399", trim: "#FFFFFF" } },
  FUL: { short: "FUL", name: "Fulham", kit: { body: "#FFFFFF", sleeves: "#FFFFFF", trim: "#111111" } },
  HUL: { short: "HUL", name: "Hull City", kit: { body: "#F5A12D", sleeves: "#111111", stripes: "#111111", trim: "#111111" } },
  IPS: { short: "IPS", name: "Ipswich Town", kit: { body: "#0044A9", sleeves: "#FFFFFF", trim: "#FFFFFF" } },
  LEE: { short: "LEE", name: "Leeds", kit: { body: "#FFFFFF", sleeves: "#FFFFFF", trim: "#1D428A" } },
  LIV: { short: "LIV", name: "Liverpool", kit: { body: "#C8102E", sleeves: "#C8102E", trim: "#F6EB61" } },
  MCI: { short: "MCI", name: "Man City", kit: { body: "#6CABDD", sleeves: "#6CABDD", trim: "#1C2C5B" } },
  MUN: { short: "MUN", name: "Man Utd", kit: { body: "#DA291C", sleeves: "#DA291C", trim: "#111111" } },
  NEW: { short: "NEW", name: "Newcastle", kit: { body: "#FFFFFF", sleeves: "#111111", stripes: "#111111", trim: "#111111" } },
  NFO: { short: "NFO", name: "Nott'm Forest", kit: { body: "#DD0000", sleeves: "#DD0000", trim: "#FFFFFF" } },
  TOT: { short: "TOT", name: "Spurs", kit: { body: "#FFFFFF", sleeves: "#FFFFFF", trim: "#132257" } },
  SUN: { short: "SUN", name: "Sunderland", kit: { body: "#FFFFFF", sleeves: "#EB172B", stripes: "#EB172B", trim: "#111111" } },
};

export type Position = "GK" | "DEF" | "MID" | "FWD";
export const POSITION_NAME: Record<Position, string> = { GK: "Goalkeeper", DEF: "Defender", MID: "Midfielder", FWD: "Forward" };

export type Player = {
  id: number;
  first: string;
  last: string;
  club: string;
  pos: Position;
  price: number; // £m
  totalPts: number;
  gwPts: number;
  ownedBy: number; // % of 9ja Fantasy managers
};

export const PLAYERS: Player[] = [
  { id: 1, first: "David", last: "Raya", club: "ARS", pos: "GK", price: 6.2, totalPts: 68, gwPts: 6, ownedBy: 42.7 },
  { id: 2, first: "Bart", last: "Verbruggen", club: "BHA", pos: "GK", price: 4.9, totalPts: 80, gwPts: 2, ownedBy: 27.3 },
  { id: 3, first: "James", last: "Trafford", club: "LEE", pos: "GK", price: 5.2, totalPts: 77, gwPts: 11, ownedBy: 10.1 },
  { id: 4, first: "Maxim", last: "De Cuyper", club: "BHA", pos: "DEF", price: 5.7, totalPts: 89, gwPts: 2, ownedBy: 53.1 },
  { id: 5, first: "Gabriel", last: "Magalhães", club: "ARS", pos: "DEF", price: 8.3, totalPts: 80, gwPts: 8, ownedBy: 29.2 },
  { id: 6, first: "Tarik", last: "Muharemović", club: "LEE", pos: "DEF", price: 5.3, totalPts: 79, gwPts: 8, ownedBy: 12.0 },
  { id: 7, first: "Lewis", last: "Hall", club: "NEW", pos: "DEF", price: 5.2, totalPts: 71, gwPts: 9, ownedBy: 17.5 },
  { id: 8, first: "Jayden", last: "Bogle", club: "LEE", pos: "DEF", price: 4.9, totalPts: 75, gwPts: 6, ownedBy: 11.6 },
  { id: 9, first: "Florian", last: "Wirtz", club: "LIV", pos: "MID", price: 8.0, totalPts: 82, gwPts: 3, ownedBy: 36.1 },
  { id: 10, first: "Morgan", last: "Rogers", club: "CHE", pos: "MID", price: 8.0, totalPts: 74, gwPts: 10, ownedBy: 40.5 },
  { id: 11, first: "Harvey", last: "Barnes", club: "NEW", pos: "MID", price: 6.5, totalPts: 80, gwPts: 2, ownedBy: 24.5 },
  { id: 12, first: "Pedro", last: "Neto", club: "CHE", pos: "MID", price: 6.5, totalPts: 71, gwPts: 9, ownedBy: 4.0 },
  { id: 13, first: "Pascal", last: "Groß", club: "BHA", pos: "MID", price: 6.3, totalPts: 82, gwPts: 1, ownedBy: 47.8 },
  { id: 14, first: "Erling", last: "Haaland", club: "MCI", pos: "FWD", price: 15.8, totalPts: 101, gwPts: 6, ownedBy: 77.6 },
  { id: 15, first: "Dominic", last: "Calvert-Lewin", club: "LEE", pos: "FWD", price: 6.3, totalPts: 72, gwPts: 2, ownedBy: 25.8 },
  { id: 16, first: "Alexander", last: "Isak", club: "LIV", pos: "FWD", price: 9.4, totalPts: 74, gwPts: 2, ownedBy: 28.3 },
  { id: 17, first: "Keane", last: "Lewis-Potter", club: "BRE", pos: "MID", price: 5.6, totalPts: 71, gwPts: 9, ownedBy: 2.8 },
  { id: 18, first: "Marcus", last: "Tavernier", club: "BOU", pos: "MID", price: 6.9, totalPts: 79, gwPts: 7, ownedBy: 36.6 },
];

export const playerById = (id: number) => PLAYERS.find((p) => p.id === id)!;

// ---------- The signed-in demo manager ----------

export const DEMO_USER = {
  name: "Ada Okafor",
  firstName: "Ada",
  initials: "AO",
  email: "ada.okafor@example.com",
  phone: "+234 803 555 0142",
  dob: "1994-06-12",
  joined: "August 2026",
  teamName: "Eko Eleven",
  teamId: 2489117,
  overallRank: 184_302,
  balanceKobo: 19_520_00,
  winningsKobo: 78_520_00,
  entries: 14,
  wins: 3,
  bestFinish: 1,
  bank: { name: "GTBank", last4: "4821", accountName: "ADA CHIOMA OKAFOR" },
};

// ---------- Gameweeks ----------

export const GW = {
  live: { event: 15, name: "Gameweek 15", kickoff: "Sat 12 Dec", progress: 0.7, matchesPlayed: 7, matchesTotal: 10 },
  next: { event: 16, name: "Gameweek 16" },
  /** The next deadline: Saturday 11:00 UTC (12:00 in Lagos), recomputed on the client. */
  nextDeadline(now = new Date()): Date {
    const d = new Date(now);
    d.setUTCHours(11, 0, 0, 0);
    const add = (6 - d.getUTCDay() + 7) % 7;
    d.setUTCDate(d.getUTCDate() + add);
    if (d <= now) d.setUTCDate(d.getUTCDate() + 7);
    return d;
  },
};

// ---------- Rooms ----------

export type DemoRoom = {
  slug: RoomSlug;
  name: string;
  feeKobo: number;
  tagline: string;
  next: { entrants: number; joined: boolean };
  live: { entrants: number; myRank: number | null; myPoints: number | null };
};

const ROOM_STATS: Record<RoomSlug, Pick<DemoRoom, "next" | "live">> = {
  rookie: { next: { entrants: 1248, joined: true }, live: { entrants: 1512, myRank: 37, myPoints: 71 } },
  amateur: { next: { entrants: 864, joined: false }, live: { entrants: 930, myRank: 4, myPoints: 71 } },
  pro: { next: { entrants: 412, joined: true }, live: { entrants: 455, myRank: 121, myPoints: 71 } },
  elite: { next: { entrants: 156, joined: false }, live: { entrants: 171, myRank: null, myPoints: null } },
  legend: { next: { entrants: 61, joined: false }, live: { entrants: 58, myRank: null, myPoints: null } },
};

export const ROOMS: DemoRoom[] = ROOM_DEFAULTS.map((r) => ({
  slug: r.slug,
  name: r.name,
  feeKobo: r.entry_fee_kobo,
  tagline: r.tagline,
  ...ROOM_STATS[r.slug],
}));

export const roomBySlug = (slug: string) => ROOMS.find((r) => r.slug === slug);

/** 40% of entry fees, split equally among the top 30% (1 to 10 winners). */
export function prizeInfo(feeKobo: number, entrants: number) {
  const poolKobo = feeKobo * entrants;
  const prizePoolKobo = Math.floor((poolKobo * 4000) / 10_000);
  const winners = winnerSlots(entrants, 3000, 10);
  const perWinnerKobo = winners ? Math.floor(prizePoolKobo / winners) : 0;
  return { poolKobo, prizePoolKobo, winners, perWinnerKobo };
}

// ---------- Leaderboards ----------

const PLACES = ["Eko", "Garki", "Kano", "Lekki", "Ibadan", "Enugu", "Owerri", "Jos", "Calabar", "Benin", "Abuja", "Ikeja", "Surulere", "Yaba", "Warri", "Ajah", "Ogba", "Makurdi", "Uyo", "Sokoto", "Akure", "Asaba", "Onitsha", "Zaria", "Ilorin", "Abeokuta", "Kaduna", "Aba", "Oshogbo", "Minna"];
const NOUNS = ["Lions", "Kings", "Eagles", "Gunners", "Strikers", "Wonders", "Jets", "Cruisers", "Icons", "Stars", "Aces", "Originals", "Mavericks", "Stallions", "Avengers", "Arrows", "Outlaws", "Zebras", "Royals", "Titans", "Falcons", "Rangers", "Warriors", "Boys", "Dynamos"];
const FIRST = ["Tunde", "Chidi", "Amina", "Femi", "Ngozi", "Emeka", "Zainab", "Segun", "Kelechi", "Halima", "Bayo", "Ifeoma", "Musa", "Tolu", "Uche", "Hauwa", "Dayo", "Obinna", "Sade", "Ibrahim", "Funke", "Nnamdi", "Aisha", "Kunle", "Chioma"];
const LAST = ["Bakare", "Eze", "Bello", "Adeyemi", "Nwosu", "Obi", "Musa", "Ojo", "Iwu", "Sani", "Ogun", "Okeke", "Lawal", "Adebayo", "Onyeka", "Danjuma", "Afolabi", "Chukwu", "Balogun", "Yusuf"];
const CAPTAINS = ["Haaland", "Haaland", "Haaland", "Wirtz", "Rogers", "Isak", "Groß", "Barnes"];

export type LeaderRow = {
  rank: number;
  team: string;
  manager: string;
  points: number;
  captain: string;
  move: number; // places gained since the last update
  isMe: boolean;
  prizeKobo: number;
};

/** A room's table: the top `limit` rows, plus the demo user's row if they are further down. */
export function leaderboard(slug: string, event: number, entrants: number, myRank: number | null, myPoints: number | null, limit = 25) {
  const rand = seeded(`${slug}-${event}`);
  const pick = <T,>(a: T[]) => a[Math.floor(rand() * a.length)];
  const used = new Set<string>([DEMO_USER.teamName]);
  const room = roomBySlug(slug);
  const { winners, perWinnerKobo } = prizeInfo(room?.feeKobo ?? 0, entrants);

  // Scores fall off with log(rank) and pass exactly through the user's rank and points.
  const anchored = myRank !== null && myPoints !== null;
  const top = anchored
    ? myRank === 1
      ? myPoints
      : myPoints + Math.max(2, Math.round(Math.log2(myRank) * 3.2))
    : 88 + Math.floor(rand() * 14);
  const slope = anchored && myRank > 1 ? (top - myPoints) / Math.log2(myRank) : 3.2;
  const scoreAt = (rank: number) => Math.round(top - Math.log2(rank) * slope);

  const rows: LeaderRow[] = [];
  for (let i = 0; i < Math.min(limit, entrants); i++) {
    const rank = i + 1;
    let team = "";
    do team = `${pick(PLACES)} ${pick(NOUNS)}`;
    while (used.has(team));
    used.add(team);
    const isMe = myRank === rank;
    const prev = rows[i - 1]?.points ?? top;
    const points = isMe ? myPoints! : Math.min(prev, scoreAt(rank) + (rand() > 0.7 ? 1 : 0));
    rows.push({
      rank,
      team: isMe ? DEMO_USER.teamName : team,
      manager: isMe ? DEMO_USER.name : `${pick(FIRST)} ${pick(LAST)}`,
      points,
      captain: pick(CAPTAINS),
      move: Math.round((rand() - 0.45) * 6),
      isMe,
      prizeKobo: rank <= winners ? perWinnerKobo : 0,
    });
  }

  // Keep a clear gap at the prize line, so no one outside the prizes is tied with the last winner.
  const w = winners;
  if (rows[w] && rows[w].points >= rows[w - 1].points) {
    const cut = rows[w - 1].points - 1;
    const meBelow = [...rows.slice(w).filter((r) => r.isMe), ...(anchored && myRank > limit ? [{ points: myPoints }] : [])];
    if (rows[w].isMe) {
      for (let i = w - 1; i >= 0 && rows[i].points <= rows[i + 1].points; i--) rows[i].points = rows[i + 1].points + (i === w - 1 ? 1 : 0);
    } else if (meBelow.every((r) => r.points <= cut)) {
      rows[w].points = cut;
      for (let i = w + 1; i < rows.length; i++) if (!rows[i].isMe) rows[i].points = Math.min(rows[i].points, rows[i - 1].points);
    }
  }

  const me: LeaderRow | null =
    anchored && myRank > limit
      ? { rank: myRank, team: DEMO_USER.teamName, manager: DEMO_USER.name, points: myPoints, captain: "Haaland", move: 12, isMe: true, prizeKobo: myRank <= winners ? perWinnerKobo : 0 }
      : null;
  return { rows, me };
}

// ---------- Contest results ----------

// The demo user's own finishes that other screens (dashboard, wallet) refer to.
const MY_PAST: Record<string, { rank: number; points: number; entrants: number }> = {
  "amateur-14": { rank: 2, points: 84, entrants: 902 },
  "rookie-14": { rank: 14, points: 84, entrants: 1460 },
  "rookie-13": { rank: 1, points: 96, entrants: 1388 },
};

export type ContestResult = ReturnType<typeof prizeInfo> & {
  event: number;
  status: "live" | "settled" | "cancelled";
  entrants: number;
  myRank: number | null;
  myPoints: number | null;
  myPrizeKobo: number;
  board: { rows: LeaderRow[]; me: LeaderRow | null };
};

/** Gameweeks 10–14 are settled, 15 is live. Anything else has no table yet. */
export function contestResult(slug: RoomSlug, event: number, limit = 25): ContestResult | null {
  const room = roomBySlug(slug);
  if (!room || event < 10 || event > GW.live.event) return null;

  if (event === GW.live.event) {
    const { entrants, myRank, myPoints } = room.live;
    const p = prizeInfo(room.feeKobo, entrants);
    return { ...p, event, status: "live", entrants, myRank, myPoints, myPrizeKobo: 0, board: leaderboard(slug, event, entrants, myRank, myPoints, limit) };
  }

  const rand = seeded(`past-${slug}-${event}`);
  if (slug === "legend" && event === 13) {
    return { ...prizeInfo(room.feeKobo, 0), event, status: "cancelled", entrants: 2, myRank: null, myPoints: null, myPrizeKobo: 0, board: { rows: [], me: null } };
  }
  const fixed = MY_PAST[`${slug}-${event}`];
  const entrants = fixed?.entrants ?? Math.round(room.live.entrants * (0.7 + rand() * 0.3));
  let myRank: number | null = fixed?.rank ?? null;
  let myPoints: number | null = fixed?.points ?? null;
  if (!fixed && rand() > 0.5) {
    myRank = 10 + Math.floor(rand() * entrants * 0.6);
    myPoints = 88 + Math.floor(rand() * 10) - Math.round(Math.log2(myRank) * 3.2);
  }
  const p = prizeInfo(room.feeKobo, entrants);
  return {
    ...p,
    event,
    status: "settled",
    entrants,
    myRank,
    myPoints,
    myPrizeKobo: myRank !== null && myRank <= p.winners ? p.perWinnerKobo : 0,
    board: leaderboard(slug, event, entrants, myRank, myPoints, limit),
  };
}

export type PastResult = {
  event: number;
  status: "settled" | "cancelled";
  entrants: number;
  winnerTeam: string;
  winnerPoints: number;
  myRank: number | null;
  myPrizeKobo: number;
};

export function pastResults(slug: RoomSlug): PastResult[] {
  return [14, 13, 12, 11, 10].map((event) => {
    const r = contestResult(slug, event, 3)!;
    const winner = r.board.rows[0];
    return {
      event,
      status: r.status === "cancelled" ? "cancelled" : "settled",
      entrants: r.entrants,
      winnerTeam: winner?.team ?? "",
      winnerPoints: winner?.points ?? 0,
      myRank: r.myRank,
      myPrizeKobo: r.myPrizeKobo,
    };
  });
}

// ---------- The demo user's FPL squad (Gameweek 15) ----------

export type SquadPick = { playerId: number; captain?: boolean; vice?: boolean; bench?: boolean };

export const MY_SQUAD: SquadPick[] = [
  { playerId: 1 },
  { playerId: 4 },
  { playerId: 5 },
  { playerId: 6 },
  { playerId: 7 },
  { playerId: 9 },
  { playerId: 10, vice: true },
  { playerId: 11 },
  { playerId: 12 },
  { playerId: 14, captain: true },
  { playerId: 15 },
  { playerId: 2, bench: true },
  { playerId: 13, bench: true },
  { playerId: 8, bench: true },
  { playerId: 16, bench: true },
];

export function squadPoints() {
  return MY_SQUAD.filter((p) => !p.bench).reduce((sum, p) => sum + playerById(p.playerId).gwPts * (p.captain ? 2 : 1), 0);
}

/** Top scorers this gameweek, with how many 9ja managers captained them. */
export const TOP_PERFORMERS = [
  { playerId: 3, captainedBy: 1.2 },
  { playerId: 10, captainedBy: 14.6 },
  { playerId: 7, captainedBy: 0.8 },
  { playerId: 12, captainedBy: 2.1 },
];

// ---------- Entries, wallet, notifications ----------

export const MY_ENTRIES = [
  { slug: "rookie" as RoomSlug, event: 16, status: "open" as const, points: null, rank: null, entrants: 1248, prizeKobo: 0 },
  { slug: "pro" as RoomSlug, event: 16, status: "open" as const, points: null, rank: null, entrants: 412, prizeKobo: 0 },
  { slug: "amateur" as RoomSlug, event: 15, status: "live" as const, points: 71, rank: 4, entrants: 930, prizeKobo: 0 },
  { slug: "rookie" as RoomSlug, event: 15, status: "live" as const, points: 71, rank: 37, entrants: 1512, prizeKobo: 0 },
  { slug: "pro" as RoomSlug, event: 15, status: "live" as const, points: 71, rank: 121, entrants: 455, prizeKobo: 0 },
  { slug: "amateur" as RoomSlug, event: 14, status: "settled" as const, points: 84, rank: 2, entrants: 902, prizeKobo: 36_080_00 },
  { slug: "rookie" as RoomSlug, event: 14, status: "settled" as const, points: 84, rank: 14, entrants: 1460, prizeKobo: 0 },
  { slug: "legend" as RoomSlug, event: 13, status: "cancelled" as const, points: null, rank: null, entrants: 2, prizeKobo: 0 },
];

export type Txn = {
  id: string;
  type: "deposit" | "entry_fee" | "prize" | "refund" | "withdrawal";
  amountKobo: number;
  title: string;
  detail: string;
  date: string;
  status?: "pending" | "paid" | "failed";
};

// The demo manager's whole season, newest first. Balance = top-ups + prizes + refunds - entries - withdrawals.
const LEDGER: Omit<Txn, "id">[] = [
  { type: "entry_fee", amountKobo: -2_500_00, title: "Room entry", detail: "Pro · Gameweek 16", date: "2026-12-12T18:40:00Z" },
  { type: "entry_fee", amountKobo: -500_00, title: "Room entry", detail: "Rookie · Gameweek 16", date: "2026-12-12T18:38:00Z" },
  { type: "deposit", amountKobo: 5_000_00, title: "Top-up", detail: "Paystack · card •••• 4081", date: "2026-12-12T18:35:00Z" },
  { type: "withdrawal", amountKobo: -45_000_00, title: "Withdrawal", detail: "GTBank ••• 4821", date: "2026-12-10T08:30:00Z", status: "paid" },
  { type: "prize", amountKobo: 36_080_00, title: "Prize", detail: "Amateur · Gameweek 14 · 2nd of 902", date: "2026-12-09T08:12:00Z" },
  { type: "entry_fee", amountKobo: -1_000_00, title: "Room entry", detail: "Amateur · Gameweek 15", date: "2026-12-05T20:02:00Z" },
  { type: "entry_fee", amountKobo: -2_500_00, title: "Room entry", detail: "Pro · Gameweek 15", date: "2026-12-05T20:01:00Z" },
  { type: "entry_fee", amountKobo: -500_00, title: "Room entry", detail: "Rookie · Gameweek 15", date: "2026-12-05T20:00:00Z" },
  { type: "withdrawal", amountKobo: -20_000_00, title: "Withdrawal", detail: "GTBank ••• 4821", date: "2026-12-02T10:15:00Z", status: "paid" },
  { type: "entry_fee", amountKobo: -1_000_00, title: "Room entry", detail: "Amateur · Gameweek 14", date: "2026-11-28T19:10:00Z" },
  { type: "entry_fee", amountKobo: -500_00, title: "Room entry", detail: "Rookie · Gameweek 14", date: "2026-11-28T19:09:00Z" },
  { type: "refund", amountKobo: 10_000_00, title: "Refund", detail: "Legend · Gameweek 13 · fewer than 3 entrants", date: "2026-11-28T11:05:00Z" },
  { type: "prize", amountKobo: 27_760_00, title: "Prize", detail: "Rookie · Gameweek 13 · 1st of 1,388", date: "2026-11-25T07:40:00Z" },
  { type: "entry_fee", amountKobo: -500_00, title: "Room entry", detail: "Rookie · Gameweek 13", date: "2026-11-21T19:32:00Z" },
  { type: "entry_fee", amountKobo: -10_000_00, title: "Room entry", detail: "Legend · Gameweek 13", date: "2026-11-21T19:30:00Z" },
  { type: "deposit", amountKobo: 20_000_00, title: "Top-up", detail: "Paystack · bank transfer", date: "2026-11-21T19:25:00Z" },
  { type: "entry_fee", amountKobo: -500_00, title: "Room entry", detail: "Rookie · Gameweek 11", date: "2026-11-07T12:00:00Z" },
  { type: "withdrawal", amountKobo: -15_000_00, title: "Withdrawal", detail: "GTBank ••• 4821", date: "2026-11-04T09:40:00Z", status: "paid" },
  { type: "entry_fee", amountKobo: -2_500_00, title: "Room entry", detail: "Pro · Gameweek 10", date: "2026-10-31T15:20:00Z" },
  { type: "entry_fee", amountKobo: -1_000_00, title: "Room entry", detail: "Amateur · Gameweek 9", date: "2026-10-24T16:45:00Z" },
  { type: "entry_fee", amountKobo: -500_00, title: "Room entry", detail: "Rookie · Gameweek 8", date: "2026-10-17T10:05:00Z" },
  { type: "prize", amountKobo: 14_680_00, title: "Prize", detail: "Rookie · Gameweek 6 · 1st of 734", date: "2026-09-30T07:30:00Z" },
  { type: "entry_fee", amountKobo: -500_00, title: "Room entry", detail: "Rookie · Gameweek 6", date: "2026-09-26T18:00:00Z" },
  { type: "deposit", amountKobo: 10_000_00, title: "Top-up", detail: "Paystack · card •••• 4081", date: "2026-08-21T12:10:00Z" },
];

export const TRANSACTIONS: Txn[] = LEDGER.map((t, i) => ({ ...t, id: `t${String(LEDGER.length - i).padStart(2, "0")}` }));

export type Notice = { id: string; kind: "prize" | "deadline" | "wallet" | "refund" | "system"; title: string; body: string; date: string; unread: boolean };

export const NOTIFICATIONS: Notice[] = [
  { id: "n1", kind: "deadline", title: "Gameweek 16 closes on Saturday", body: "You're in Rookie and Pro. Amateur, Elite and Legend are still open.", date: "2026-12-13T09:00:00Z", unread: true },
  { id: "n2", kind: "prize", title: "You finished 2nd in Amateur", body: "Gameweek 14: 84 points. ₦36,080 is in your wallet.", date: "2026-12-09T08:12:00Z", unread: true },
  { id: "n3", kind: "wallet", title: "Withdrawal paid", body: "₦45,000 was sent to GTBank ••• 4821.", date: "2026-12-10T08:41:00Z", unread: false },
  { id: "n4", kind: "refund", title: "Legend · Gameweek 13 was cancelled", body: "Only 2 managers entered, so your ₦10,000 was refunded.", date: "2026-11-28T11:05:00Z", unread: false },
  { id: "n5", kind: "prize", title: "You won Rookie · Gameweek 13", body: "1st of 1,388 with 96 points. ₦27,760 is in your wallet.", date: "2026-11-25T07:40:00Z", unread: false },
  { id: "n6", kind: "system", title: "Welcome to 9ja Fantasy", body: "Your FPL team Eko Eleven is verified. Pick a room and good luck.", date: "2026-08-21T12:00:00Z", unread: false },
];

// ---------- Admin ----------

/** One gameweek across all rooms: entry fees taken, platform revenue kept (60% plus rounding), entries. */
function gameweekTotals(event: number) {
  let feesKobo = 0;
  let revenueKobo = 0;
  let entries = 0;
  for (const r of ROOMS) {
    const c = contestResult(r.slug, event, 1);
    if (!c || c.status === "cancelled") continue;
    feesKobo += c.poolKobo;
    revenueKobo += c.poolKobo - c.perWinnerKobo * c.winners;
    entries += c.entrants;
  }
  return { feesKobo, revenueKobo, entries };
}

/** Platform revenue per settled gameweek. GW10–14 come from the contest tables; earlier weeks ramp up to them. */
export const REVENUE_BY_GW = (() => {
  const rand = seeded("revenue");
  const settled = [10, 11, 12, 13, 14].map((event) => ({ event, revenueKobo: gameweekTotals(event).revenueKobo }));
  const base = settled[0].revenueKobo;
  const early = Array.from({ length: 9 }, (_, i) => {
    const factor = (0.42 + 0.058 * (i + 1)) * (0.94 + rand() * 0.12);
    return { event: i + 1, revenueKobo: Math.round((base * factor) / 10_000) * 10_000 };
  });
  return [...early, ...settled];
})();

export type WithdrawalRow = {
  id: string;
  user: string;
  email: string;
  team: string;
  bank: string;
  account: string;
  accountName: string;
  nameMatches: boolean;
  phoneVerified: boolean;
  amountKobo: number;
  requested: string;
  status: "pending" | "approved" | "paid" | "rejected" | "failed";
};

export const WITHDRAWALS: WithdrawalRow[] = [
  { id: "w-1048", user: "Tunde Bakare", email: "tunde.b@example.com", team: "Ikeja Icons", bank: "Access Bank", account: "••• 2207", accountName: "TUNDE ADEWALE BAKARE", nameMatches: true, phoneVerified: true, amountKobo: 45_000_00, requested: "2026-12-13T07:42:00Z", status: "pending" },
  { id: "w-1047", user: "Amina Bello", email: "amina.bello@example.com", team: "Kano Kings", bank: "Zenith Bank", account: "••• 9915", accountName: "AMINA BELLO", nameMatches: true, phoneVerified: true, amountKobo: 12_500_00, requested: "2026-12-13T06:10:00Z", status: "pending" },
  { id: "w-1046", user: "Chidi Eze", email: "chidi.eze@example.com", team: "Enugu Eagles", bank: "GTBank", account: "••• 0433", accountName: "OKWUDILI EZE", nameMatches: false, phoneVerified: true, amountKobo: 60_000_00, requested: "2026-12-12T22:31:00Z", status: "pending" },
  { id: "w-1045", user: "Ngozi Nwosu", email: "ngozi.n@example.com", team: "Owerri Wonders", bank: "Opay", account: "••• 7720", accountName: "NGOZI ADAEZE NWOSU", nameMatches: true, phoneVerified: true, amountKobo: 8_000_00, requested: "2026-12-12T19:05:00Z", status: "pending" },
  { id: "w-1044", user: "Segun Ojo", email: "segun.ojo@example.com", team: "Akure Avengers", bank: "Kuda", account: "••• 1182", accountName: "SEGUN OJO", nameMatches: true, phoneVerified: false, amountKobo: 25_000_00, requested: "2026-12-12T15:47:00Z", status: "pending" },
  { id: "w-1043", user: "Halima Sani", email: "halima.sani@example.com", team: "Sokoto Stallions", bank: "First Bank", account: "••• 6094", accountName: "HALIMA SANI", nameMatches: true, phoneVerified: true, amountKobo: 30_000_00, requested: "2026-12-12T11:20:00Z", status: "pending" },
  { id: "w-1042", user: "Kelechi Iwu", email: "kelechi.iwu@example.com", team: "Aba Dynamos", bank: "UBA", account: "••• 3358", accountName: "KELECHI IWU", nameMatches: true, phoneVerified: true, amountKobo: 6_000_00, requested: "2026-12-12T09:02:00Z", status: "pending" },
  { id: "w-1041", user: "Femi Adeyemi", email: "femi.a@example.com", team: "Ibadan Titans", bank: "GTBank", account: "••• 5521", accountName: "OLUWAFEMI ADEYEMI", nameMatches: true, phoneVerified: true, amountKobo: 18_000_00, requested: "2026-12-11T16:30:00Z", status: "paid" },
  { id: "w-1042a", user: "Ada Okafor", email: "ada.okafor@example.com", team: "Eko Eleven", bank: "GTBank", account: "••• 4821", accountName: "ADA CHIOMA OKAFOR", nameMatches: true, phoneVerified: true, amountKobo: 45_000_00, requested: "2026-12-10T08:30:00Z", status: "paid" },
  { id: "w-1040", user: "Ada Okafor", email: "ada.okafor@example.com", team: "Eko Eleven", bank: "GTBank", account: "••• 4821", accountName: "ADA CHIOMA OKAFOR", nameMatches: true, phoneVerified: true, amountKobo: 20_000_00, requested: "2026-12-02T09:55:00Z", status: "paid" },
  { id: "w-1039", user: "Musa Danjuma", email: "musa.d@example.com", team: "Jos Jets", bank: "Moniepoint", account: "••• 8870", accountName: "MUSA DANJUMA", nameMatches: true, phoneVerified: true, amountKobo: 9_500_00, requested: "2026-12-01T13:12:00Z", status: "rejected" },
];

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  team: string;
  teamId: number;
  balanceKobo: number;
  entries: number;
  winningsKobo: number;
  joined: string;
  status: "active" | "suspended" | "unverified";
};

export const ADMIN_USERS: AdminUser[] = [
  { id: "u1", name: "Ada Okafor", email: "ada.okafor@example.com", team: "Eko Eleven", teamId: 2489117, balanceKobo: 19_520_00, entries: 14, winningsKobo: 78_520_00, joined: "2026-08-21", status: "active" },
  { id: "u2", name: "Tunde Bakare", email: "tunde.b@example.com", team: "Ikeja Icons", teamId: 1180442, balanceKobo: 51_200_00, entries: 31, winningsKobo: 118_000_00, joined: "2026-08-14", status: "active" },
  { id: "u3", name: "Amina Bello", email: "amina.bello@example.com", team: "Kano Kings", teamId: 3301298, balanceKobo: 12_500_00, entries: 9, winningsKobo: 21_700_00, joined: "2026-09-02", status: "active" },
  { id: "u4", name: "Chidi Eze", email: "chidi.eze@example.com", team: "Enugu Eagles", teamId: 905117, balanceKobo: 60_000_00, entries: 22, winningsKobo: 96_400_00, joined: "2026-08-16", status: "active" },
  { id: "u5", name: "Ngozi Nwosu", email: "ngozi.n@example.com", team: "Owerri Wonders", teamId: 4410923, balanceKobo: 8_000_00, entries: 6, winningsKobo: 9_800_00, joined: "2026-10-11", status: "active" },
  { id: "u6", name: "Segun Ojo", email: "segun.ojo@example.com", team: "Akure Avengers", teamId: 2771045, balanceKobo: 25_000_00, entries: 12, winningsKobo: 33_500_00, joined: "2026-09-19", status: "active" },
  { id: "u7", name: "Bayo Ogun", email: "bayo.ogun@example.com", team: "—", teamId: 0, balanceKobo: 0, entries: 0, winningsKobo: 0, joined: "2026-12-12", status: "unverified" },
  { id: "u8", name: "Musa Danjuma", email: "musa.d@example.com", team: "Jos Jets", teamId: 1603377, balanceKobo: 9_500_00, entries: 18, winningsKobo: 4_000_00, joined: "2026-08-30", status: "suspended" },
  { id: "u9", name: "Ifeoma Okeke", email: "ifeoma.okeke@example.com", team: "Onitsha Royals", teamId: 3920014, balanceKobo: 3_500_00, entries: 11, winningsKobo: 15_200_00, joined: "2026-09-07", status: "active" },
  { id: "u10", name: "Kunle Afolabi", email: "kunle.a@example.com", team: "Abeokuta Rangers", teamId: 2209981, balanceKobo: 102_000_00, entries: 40, winningsKobo: 211_900_00, joined: "2026-08-12", status: "active" },
];

export type AdminContest = {
  id: string;
  slug: RoomSlug;
  room: string;
  event: number;
  status: "open" | "locked" | "live" | "settled" | "cancelled";
  entrants: number;
  poolKobo: number;
  prizePoolKobo: number;
  winners: number;
};

export const ADMIN_CONTESTS: AdminContest[] = [
  ...ROOMS.map((r) => ({ event: 16, status: "open" as const, entrants: r.next.entrants, r })),
  ...ROOMS.map((r) => ({ event: 15, status: "live" as const, entrants: r.live.entrants, r })),
  ...ROOMS.map((r) => ({ event: 14, status: "settled" as const, entrants: contestResult(r.slug, 14, 1)!.entrants, r })),
  { event: 13, status: "cancelled" as const, entrants: 2, r: roomBySlug("legend")! },
].map(({ event, status, entrants, r }) => {
  const p = prizeInfo(r.feeKobo, entrants);
  return {
    id: `${r.slug}-gw${event}`,
    slug: r.slug,
    room: r.name,
    event,
    status,
    entrants,
    poolKobo: p.poolKobo,
    prizePoolKobo: status === "cancelled" ? 0 : p.prizePoolKobo,
    winners: status === "cancelled" ? 0 : p.winners,
  };
});

// ---------- Admin headline numbers, derived from the data above so every screen agrees ----------

const liveTotals = gameweekTotals(GW.live.event);
const lastTotals = gameweekTotals(GW.live.event - 1);
const pctChange = (now: number, before: number) => Math.round((now / before - 1) * 1000) / 10;
// Many managers enter more than one room, so there are fewer players than entries.
const playersFrom = (entries: number) => Math.round(entries * 0.78);
const pendingWithdrawals = WITHDRAWALS.filter((w) => w.status === "pending");

export const ADMIN_KPIS = {
  managers: 12_840,
  managersDelta: 412,
  activeThisGw: playersFrom(liveTotals.entries),
  activeDelta: pctChange(liveTotals.entries, lastTotals.entries),
  poolsKobo: liveTotals.feesKobo,
  poolsDelta: pctChange(liveTotals.feesKobo, lastTotals.feesKobo),
  revenueSeasonKobo: REVENUE_BY_GW.reduce((sum, r) => sum + r.revenueKobo, 0),
  pendingWithdrawals: pendingWithdrawals.length,
  pendingWithdrawalsKobo: pendingWithdrawals.reduce((sum, w) => sum + w.amountKobo, 0),
};
