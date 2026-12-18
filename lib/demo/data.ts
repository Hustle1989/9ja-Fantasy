// Sample data for the 9ja-specific parts of the design preview: rooms, entrants, wallet,
// notifications and admin. Nothing here touches the database, auth or payments, and every
// manager, team name and naira amount is made up.
//
// Real FPL data (gameweeks, deadlines, players, a linked team) comes from lib/fpl/view.ts.
// The sample "world" is built around FPL's real current gameweek (see sampleWorld), so the
// made-up rooms always talk about the same gameweeks as the real FPL data beside them.
import { formatNaira } from "@/lib/money";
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

const NEUTRAL_KIT: Kit = { body: "#3B4A41", sleeves: "#3B4A41", trim: "#FFFFFF" };

/** A club by its short name. Clubs promoted after this list was written get a plain kit. */
export function clubOf(short: string, name?: string): Club {
  return CLUBS[short] ?? { short, name: name ?? short, kit: NEUTRAL_KIT };
}

export type Position = "GK" | "DEF" | "MID" | "FWD";
export const POSITION_NAME: Record<Position, string> = { GK: "Goalkeeper", DEF: "Defender", MID: "Midfielder", FWD: "Forward" };

export type Player = {
  id: number;
  first: string;
  last: string;
  /** The short display name FPL uses on the pitch, e.g. "Haaland". */
  web: string;
  club: string;
  pos: Position;
  price: number; // £m
  totalPts: number;
  gwPts: number;
  ownedBy: number; // % of managers
};

// The sample squad shown until a real FPL team is linked.
export const PLAYERS: Player[] = [
  { id: 1, first: "David", last: "Raya", web: "Raya", club: "ARS", pos: "GK", price: 6.2, totalPts: 68, gwPts: 6, ownedBy: 42.7 },
  { id: 2, first: "Bart", last: "Verbruggen", web: "Verbruggen", club: "BHA", pos: "GK", price: 4.9, totalPts: 80, gwPts: 2, ownedBy: 27.3 },
  { id: 3, first: "James", last: "Trafford", web: "Trafford", club: "LEE", pos: "GK", price: 5.2, totalPts: 77, gwPts: 11, ownedBy: 10.1 },
  { id: 4, first: "Maxim", last: "De Cuyper", web: "De Cuyper", club: "BHA", pos: "DEF", price: 5.7, totalPts: 89, gwPts: 2, ownedBy: 53.1 },
  { id: 5, first: "Gabriel", last: "Magalhães", web: "Gabriel", club: "ARS", pos: "DEF", price: 8.3, totalPts: 80, gwPts: 8, ownedBy: 29.2 },
  { id: 6, first: "Tarik", last: "Muharemović", web: "Muharemović", club: "LEE", pos: "DEF", price: 5.3, totalPts: 79, gwPts: 8, ownedBy: 12.0 },
  { id: 7, first: "Lewis", last: "Hall", web: "Hall", club: "NEW", pos: "DEF", price: 5.2, totalPts: 71, gwPts: 9, ownedBy: 17.5 },
  { id: 8, first: "Jayden", last: "Bogle", web: "Bogle", club: "LEE", pos: "DEF", price: 4.9, totalPts: 75, gwPts: 6, ownedBy: 11.6 },
  { id: 9, first: "Florian", last: "Wirtz", web: "Wirtz", club: "LIV", pos: "MID", price: 8.0, totalPts: 82, gwPts: 3, ownedBy: 36.1 },
  { id: 10, first: "Morgan", last: "Rogers", web: "Rogers", club: "CHE", pos: "MID", price: 8.0, totalPts: 74, gwPts: 10, ownedBy: 40.5 },
  { id: 11, first: "Harvey", last: "Barnes", web: "Barnes", club: "NEW", pos: "MID", price: 6.5, totalPts: 80, gwPts: 2, ownedBy: 24.5 },
  { id: 12, first: "Pedro", last: "Neto", web: "Neto", club: "CHE", pos: "MID", price: 6.5, totalPts: 71, gwPts: 9, ownedBy: 4.0 },
  { id: 13, first: "Pascal", last: "Groß", web: "Groß", club: "BHA", pos: "MID", price: 6.3, totalPts: 82, gwPts: 1, ownedBy: 47.8 },
  { id: 14, first: "Erling", last: "Haaland", web: "Haaland", club: "MCI", pos: "FWD", price: 15.8, totalPts: 101, gwPts: 6, ownedBy: 77.6 },
  { id: 15, first: "Dominic", last: "Calvert-Lewin", web: "Calvert-Lewin", club: "LEE", pos: "FWD", price: 6.3, totalPts: 72, gwPts: 2, ownedBy: 25.8 },
  { id: 16, first: "Alexander", last: "Isak", web: "Isak", club: "LIV", pos: "FWD", price: 9.4, totalPts: 74, gwPts: 2, ownedBy: 28.3 },
];

export const playerById = (id: number) => PLAYERS.find((p) => p.id === id)!;

/** Shown on the landing page if FPL can't be reached. */
export const SAMPLE_TOP_PERFORMERS = [3, 10, 7, 12].map(playerById);

// ---------- Squads (the sample one, or a real one mapped to the same shape) ----------

export type SquadSlot = {
  player: Player;
  captain: boolean;
  vice: boolean;
  bench: boolean;
  /** Points this player adds: ×2 for the captain (×3 with Triple Captain). Bench players show their raw score. */
  points: number;
};

const SAMPLE_PICKS: { id: number; captain?: boolean; vice?: boolean; bench?: boolean }[] = [
  { id: 1 },
  { id: 4 },
  { id: 5 },
  { id: 6 },
  { id: 7 },
  { id: 9 },
  { id: 10, vice: true },
  { id: 11 },
  { id: 12 },
  { id: 14, captain: true },
  { id: 15 },
  { id: 2, bench: true },
  { id: 13, bench: true },
  { id: 8, bench: true },
  { id: 16, bench: true },
];

export const SAMPLE_SQUAD: SquadSlot[] = SAMPLE_PICKS.map((p) => {
  const player = playerById(p.id);
  return {
    player,
    captain: !!p.captain,
    vice: !!p.vice,
    bench: !!p.bench,
    points: player.gwPts * (p.captain ? 2 : 1),
  };
});

export const squadPoints = (squad: SquadSlot[]) => squad.filter((s) => !s.bench).reduce((sum, s) => sum + s.points, 0);

/** The made-up team used until a real FPL team is linked. It has no FPL id on purpose. */
export const SAMPLE_TEAM = {
  name: "Eko Eleven",
  points: squadPoints(SAMPLE_SQUAD),
  overallRank: 184_302,
  rankGain: 21_480,
  valueM: SAMPLE_SQUAD.reduce((s, x) => s + x.player.price, 0),
  bankM: 0.4,
};

// ---------- The signed-in demo account ----------

export const DEMO_USER = {
  name: "Ada Okafor",
  firstName: "Ada",
  initials: "AO",
  email: "ada.okafor@example.com",
  phone: "+234 803 555 0142",
  dob: "1994-06-12",
  joined: "August 2026",
  bank: { name: "GTBank", last4: "4821", accountName: "ADA CHIOMA OKAFOR" },
};

// ---------- Rooms ----------

export type DemoRoom = {
  slug: RoomSlug;
  name: string;
  feeKobo: number;
  tagline: string;
  /** The contest that is open for entries (FPL's next gameweek). */
  next: { entrants: number; joined: boolean };
  /** The contest for FPL's current gameweek. */
  live: { entrants: number; myRank: number | null; myPoints: number | null };
};

const ROOM_STATS: Record<RoomSlug, Pick<DemoRoom, "next" | "live">> = {
  rookie: { next: { entrants: 1248, joined: true }, live: { entrants: 1512, myRank: 37, myPoints: null } },
  amateur: { next: { entrants: 864, joined: false }, live: { entrants: 930, myRank: 4, myPoints: null } },
  pro: { next: { entrants: 412, joined: true }, live: { entrants: 455, myRank: 121, myPoints: null } },
  elite: { next: { entrants: 156, joined: false }, live: { entrants: 171, myRank: null, myPoints: null } },
  legend: { next: { entrants: 61, joined: false }, live: { entrants: 58, myRank: null, myPoints: null } },
};

/** Room names, fees and entrant counts. These don't depend on the gameweek. */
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

// ---------- Shared shapes ----------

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

export type ContestResult = ReturnType<typeof prizeInfo> & {
  event: number;
  status: "live" | "settled" | "cancelled";
  entrants: number;
  myRank: number | null;
  myPoints: number | null;
  myPrizeKobo: number;
  board: { rows: LeaderRow[]; me: LeaderRow | null };
};

export type PastResult = {
  event: number;
  status: "settled" | "cancelled";
  entrants: number;
  winnerTeam: string;
  winnerPoints: number;
  myRank: number | null;
  myPrizeKobo: number;
};

export type MyEntry = {
  slug: RoomSlug;
  event: number;
  status: "open" | "live" | "settled" | "cancelled";
  points: number | null;
  rank: number | null;
  entrants: number;
  prizeKobo: number;
};

export type Txn = {
  id: string;
  type: "deposit" | "entry_fee" | "prize" | "refund" | "withdrawal";
  amountKobo: number;
  title: string;
  detail: string;
  date: string;
  status?: "pending" | "paid" | "failed";
};

export type Notice = { id: string; kind: "prize" | "deadline" | "wallet" | "refund" | "system"; title: string; body: string; date: string; unread: boolean };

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

// ---------- Admin data that doesn't depend on the gameweek ----------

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

const pendingWithdrawals = WITHDRAWALS.filter((w) => w.status === "pending");

export const ADMIN_STATIC = {
  managers: 12_840,
  managersDelta: 412,
  pendingWithdrawals: pendingWithdrawals.length,
  pendingWithdrawalsKobo: pendingWithdrawals.reduce((sum, w) => sum + w.amountKobo, 0),
};

// ---------- The sample world, built around FPL's real current gameweek ----------

const PLACES = ["Eko", "Garki", "Kano", "Lekki", "Ibadan", "Enugu", "Owerri", "Jos", "Calabar", "Benin", "Abuja", "Ikeja", "Surulere", "Yaba", "Warri", "Ajah", "Ogba", "Makurdi", "Uyo", "Sokoto", "Akure", "Asaba", "Onitsha", "Zaria", "Ilorin", "Abeokuta", "Kaduna", "Aba", "Oshogbo", "Minna"];
const NOUNS = ["Lions", "Kings", "Eagles", "Gunners", "Strikers", "Wonders", "Jets", "Cruisers", "Icons", "Stars", "Aces", "Originals", "Mavericks", "Stallions", "Avengers", "Arrows", "Outlaws", "Zebras", "Royals", "Titans", "Falcons", "Rangers", "Warriors", "Boys", "Dynamos"];
const FIRST = ["Tunde", "Chidi", "Amina", "Femi", "Ngozi", "Emeka", "Zainab", "Segun", "Kelechi", "Halima", "Bayo", "Ifeoma", "Musa", "Tolu", "Uche", "Hauwa", "Dayo", "Obinna", "Sade", "Ibrahim", "Funke", "Nnamdi", "Aisha", "Kunle", "Chioma"];
const LAST = ["Bakare", "Eze", "Bello", "Adeyemi", "Nwosu", "Obi", "Musa", "Ojo", "Iwu", "Sani", "Ogun", "Okeke", "Lawal", "Adebayo", "Onyeka", "Danjuma", "Afolabi", "Chukwu", "Balogun", "Yusuf"];
const CAPTAINS = ["Haaland", "Haaland", "Haaland", "Wirtz", "Rogers", "Isak", "Groß", "Barnes"];

export type SampleContext = {
  /** FPL's current gameweek. */
  live: number;
  /** FPL has confirmed the current gameweek's scores, so its rooms are settled. */
  final: boolean;
  /** Deadlines from FPL, used to date the sample activity. */
  liveDeadline: string | null;
  nextDeadline: string | null;
  /** The viewer's team in the rooms: the linked FPL team, or the sample one. */
  me: { team: string; points: number };
};

// The sample history was written for Gameweek 15 with a deadline of Sat 12 Dec 2026, 11:00 UTC.
// Every date below is moved by the same amount so it lines up with the real current gameweek.
const TEMPLATE_LIVE = 15;
const TEMPLATE_DEADLINE = Date.parse("2026-12-12T11:00:00Z");
// The sample history needs nine earlier gameweeks, and a next gameweek after the current one.
const MIN_LIVE = 10;
const MAX_LIVE = 37;

const gwName = (event: number) => `Gameweek ${event}`;
const ordinal = (n: number) => {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return `${n.toLocaleString("en-NG")}${s[(v - 20) % 10] || s[v] || s[0]}`;
};

function buildWorld(ctx: SampleContext) {
  const L = Math.min(Math.max(ctx.live, MIN_LIVE), MAX_LIVE);
  const N = L + 1;
  const final = ctx.final && L === ctx.live;
  const shiftMs = ctx.liveDeadline && L === ctx.live ? Date.parse(ctx.liveDeadline) - TEMPLATE_DEADLINE : (L - TEMPLATE_LIVE) * 7 * 86_400_000;
  const at = (templateIso: string) => new Date(Date.parse(templateIso) + shiftMs).toISOString();
  const now = Date.now();
  const me = { team: ctx.me.team, manager: DEMO_USER.name, points: ctx.me.points };

  const rooms: DemoRoom[] = ROOMS.map((r) => ({
    ...r,
    live: { ...r.live, myPoints: r.live.myRank === null ? null : me.points },
  }));
  const room = (slug: string) => rooms.find((r) => r.slug === slug);

  // ----- Leaderboards -----

  /** A room's table: the top `limit` rows, plus the viewer's row if they are further down. */
  function leaderboard(slug: string, event: number, entrants: number, myRank: number | null, myPoints: number | null, limit = 25) {
    const rand = seeded(`${slug}-${event}`);
    const pick = <T,>(a: T[]) => a[Math.floor(rand() * a.length)];
    const used = new Set<string>([me.team]);
    const { winners, perWinnerKobo } = prizeInfo(room(slug)?.feeKobo ?? 0, entrants);

    // Scores fall off with log(rank) and pass exactly through the viewer's rank and points.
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
      const points = isMe ? myPoints! : Math.max(0, Math.min(prev, scoreAt(rank) + (rand() > 0.7 ? 1 : 0)));
      rows.push({
        rank,
        team: isMe ? me.team : team,
        manager: isMe ? me.manager : `${pick(FIRST)} ${pick(LAST)}`,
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

    const mine: LeaderRow | null =
      anchored && myRank > limit
        ? { rank: myRank, team: me.team, manager: me.manager, points: myPoints, captain: "Haaland", move: 12, isMe: true, prizeKobo: myRank <= winners ? perWinnerKobo : 0 }
        : null;
    return { rows, me: mine };
  }

  // ----- Contest results -----

  // The viewer's own finishes that other screens (dashboard, wallet) refer to.
  const MY_PAST: Record<string, { rank: number; points: number; entrants: number }> = {
    [`amateur-${L - 1}`]: { rank: 2, points: 84, entrants: 902 },
    [`rookie-${L - 1}`]: { rank: 14, points: 84, entrants: 1460 },
    [`rookie-${L - 2}`]: { rank: 1, points: 96, entrants: 1388 },
  };
  const cancelled = { slug: "legend", event: L - 2, entrants: 2 };

  /** The five gameweeks before the current one are settled; the current one is live, or settled once FPL confirms it. */
  function contestResult(slug: RoomSlug, event: number, limit = 25): ContestResult | null {
    const r = room(slug);
    if (!r || event < L - 5 || event > L) return null;

    if (event === L) {
      const { entrants, myRank, myPoints } = r.live;
      const p = prizeInfo(r.feeKobo, entrants);
      return {
        ...p,
        event,
        status: final ? "settled" : "live",
        entrants,
        myRank,
        myPoints,
        myPrizeKobo: final && myRank !== null && myRank <= p.winners ? p.perWinnerKobo : 0,
        board: leaderboard(slug, event, entrants, myRank, myPoints, limit),
      };
    }

    const rand = seeded(`past-${slug}-${event - L}`);
    if (slug === cancelled.slug && event === cancelled.event) {
      return { ...prizeInfo(r.feeKobo, 0), event, status: "cancelled", entrants: cancelled.entrants, myRank: null, myPoints: null, myPrizeKobo: 0, board: { rows: [], me: null } };
    }
    const fixed = MY_PAST[`${slug}-${event}`];
    const entrants = fixed?.entrants ?? Math.round(r.live.entrants * (0.7 + rand() * 0.3));
    let myRank: number | null = fixed?.rank ?? null;
    let myPoints: number | null = fixed?.points ?? null;
    if (!fixed && rand() > 0.5) {
      myRank = 10 + Math.floor(rand() * entrants * 0.6);
      myPoints = 88 + Math.floor(rand() * 10) - Math.round(Math.log2(myRank) * 3.2);
    }
    const p = prizeInfo(r.feeKobo, entrants);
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

  function pastResults(slug: RoomSlug): PastResult[] {
    return [L - 1, L - 2, L - 3, L - 4, L - 5].map((event) => {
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

  // ----- The viewer's entries -----

  const current = (slug: RoomSlug): MyEntry => {
    const c = contestResult(slug, L, 1)!;
    return { slug, event: L, status: c.status === "settled" ? "settled" : "live", points: c.myPoints, rank: c.myRank, entrants: c.entrants, prizeKobo: c.myPrizeKobo };
  };
  const entries: MyEntry[] = [
    { slug: "rookie", event: N, status: "open", points: null, rank: null, entrants: room("rookie")!.next.entrants, prizeKobo: 0 },
    { slug: "pro", event: N, status: "open", points: null, rank: null, entrants: room("pro")!.next.entrants, prizeKobo: 0 },
    current("amateur"),
    current("rookie"),
    current("pro"),
    { slug: "amateur", event: L - 1, status: "settled", points: 84, rank: 2, entrants: 902, prizeKobo: contestResult("amateur", L - 1, 1)!.myPrizeKobo },
    { slug: "rookie", event: L - 1, status: "settled", points: 84, rank: 14, entrants: 1460, prizeKobo: 0 },
    { slug: "legend", event: L - 2, status: "cancelled", points: null, rank: null, entrants: 2, prizeKobo: 0 },
  ];

  // ----- Wallet -----

  const fee = (slug: RoomSlug) => roomBySlug(slug)!.feeKobo;
  const label = (slug: RoomSlug) => roomBySlug(slug)!.name;
  const prizeOf = (slug: RoomSlug, event: number) => contestResult(slug, event, 1)!.myPrizeKobo;
  type Row = Omit<Txn, "id"> & { event?: number };
  const entry = (slug: RoomSlug, event: number, date: string): Row => ({
    type: "entry_fee",
    amountKobo: -fee(slug),
    title: "Room entry",
    detail: `${label(slug)} · ${gwName(event)}`,
    date: at(date),
    event,
  });
  const prize = (slug: RoomSlug, event: number, place: string, of: number, date: string, amountKobo = prizeOf(slug, event)): Row => ({
    type: "prize",
    amountKobo,
    title: "Prize",
    detail: `${label(slug)} · ${gwName(event)} · ${place} of ${of.toLocaleString("en-NG")}`,
    date,
    event,
  });

  // Balance = top-ups + prizes + refunds - entries - withdrawals.
  const ledger: Row[] = [
    entry("pro", N, "2026-12-12T18:40:00Z"),
    entry("rookie", N, "2026-12-12T18:38:00Z"),
    { type: "deposit", amountKobo: 5_000_00, title: "Top-up", detail: "Paystack · card •••• 4081", date: at("2026-12-12T18:35:00Z") },
    { type: "withdrawal", amountKobo: -45_000_00, title: "Withdrawal", detail: "GTBank ••• 4821", date: at("2026-12-10T08:30:00Z"), status: "paid" },
    prize("amateur", L - 1, "2nd", 902, at("2026-12-09T08:12:00Z")),
    entry("amateur", L, "2026-12-05T20:02:00Z"),
    entry("pro", L, "2026-12-05T20:01:00Z"),
    entry("rookie", L, "2026-12-05T20:00:00Z"),
    { type: "withdrawal", amountKobo: -20_000_00, title: "Withdrawal", detail: "GTBank ••• 4821", date: at("2026-12-02T10:15:00Z"), status: "paid" },
    entry("amateur", L - 1, "2026-11-28T19:10:00Z"),
    entry("rookie", L - 1, "2026-11-28T19:09:00Z"),
    { type: "refund", amountKobo: fee("legend"), title: "Refund", detail: `Legend · ${gwName(L - 2)} · fewer than 3 entrants`, date: at("2026-11-28T11:05:00Z") },
    prize("rookie", L - 2, "1st", 1388, at("2026-11-25T07:40:00Z")),
    entry("rookie", L - 2, "2026-11-21T19:32:00Z"),
    entry("legend", L - 2, "2026-11-21T19:30:00Z"),
    { type: "deposit", amountKobo: 20_000_00, title: "Top-up", detail: "Paystack · bank transfer", date: at("2026-11-21T19:25:00Z") },
    entry("rookie", L - 4, "2026-11-07T12:00:00Z"),
    { type: "withdrawal", amountKobo: -15_000_00, title: "Withdrawal", detail: "GTBank ••• 4821", date: at("2026-11-04T09:40:00Z"), status: "paid" },
    entry("pro", L - 5, "2026-10-31T15:20:00Z"),
    entry("amateur", L - 6, "2026-10-24T16:45:00Z"),
    entry("rookie", L - 7, "2026-10-17T10:05:00Z"),
    prize("rookie", L - 9, "1st", 734, at("2026-09-30T07:30:00Z"), 14_680_00),
    entry("rookie", L - 9, "2026-09-26T18:00:00Z"),
    { type: "deposit", amountKobo: 10_000_00, title: "Top-up", detail: "Paystack · card •••• 4081", date: at("2026-08-21T12:10:00Z") },
  ];

  // Once FPL confirms the current gameweek, its rooms settle and any prize lands in the wallet.
  const settledPrize = final ? entries.find((e) => e.event === L && e.prizeKobo > 0) : undefined;
  const prizeDate = new Date(Math.min(Date.parse(at("2026-12-15T07:30:00Z")), now)).toISOString();
  if (settledPrize) {
    const c = contestResult(settledPrize.slug, L, 1)!;
    ledger.unshift(prize(settledPrize.slug, L, ordinal(c.myRank!), c.entrants, prizeDate, settledPrize.prizeKobo));
  }
  ledger.sort((a, b) => Date.parse(b.date) - Date.parse(a.date));

  const transactions: Txn[] = ledger.map(({ event: _event, ...t }, i) => ({ ...t, id: `t${String(ledger.length - i).padStart(2, "0")}` }));
  const prizes = ledger.filter((t) => t.type === "prize");
  const balanceKobo = ledger.reduce((sum, t) => sum + t.amountKobo, 0);
  const winningsKobo = prizes.reduce((sum, t) => sum + t.amountKobo, 0);
  const lastPrize = prizes[0];
  const lastSettled = final ? L : L - 1;
  // Cumulative winnings (in naira) after each settled gameweek, for the sparkline.
  const winningsTrend = Array.from({ length: lastSettled }, (_, i) =>
    prizes.filter((p) => (p.event ?? 0) <= i + 1).reduce((sum, p) => sum + p.amountKobo / 100, 0),
  );

  const stats = {
    balanceKobo,
    winningsKobo,
    entries: ledger.filter((t) => t.type === "entry_fee").length,
    wins: prizes.length,
    lastPrize: lastPrize ? { kobo: lastPrize.amountKobo, event: lastPrize.event! } : null,
    bestFinish: { place: "1st", detail: `Rookie · GW${L - 2}, of 1,388` },
    winningsTrend,
  };

  // ----- Notifications -----

  const closes = ctx.nextDeadline
    ? `on ${new Intl.DateTimeFormat("en-NG", { weekday: "long", timeZone: "Africa/Lagos" }).format(new Date(ctx.nextDeadline))}`
    : "soon";
  const notifications: Notice[] = [
    ...(settledPrize
      ? [
          {
            id: "n0",
            kind: "prize" as const,
            title: `You finished ${ordinal(settledPrize.rank!)} in ${label(settledPrize.slug)}`,
            body: `${gwName(L)}: ${settledPrize.points} points. ${formatNaira(settledPrize.prizeKobo)} is in your wallet.`,
            date: prizeDate,
            unread: true,
          },
        ]
      : []),
    { id: "n1", kind: "deadline", title: `${gwName(N)} closes ${closes}`, body: "You're in Rookie and Pro. Amateur, Elite and Legend are still open.", date: at("2026-12-13T09:00:00Z"), unread: true },
    { id: "n2", kind: "prize", title: "You finished 2nd in Amateur", body: `${gwName(L - 1)}: 84 points. ${formatNaira(prizeOf("amateur", L - 1))} is in your wallet.`, date: at("2026-12-09T08:12:00Z"), unread: true },
    { id: "n3", kind: "wallet", title: "Withdrawal paid", body: "₦45,000 was sent to GTBank ••• 4821.", date: at("2026-12-10T08:41:00Z"), unread: false },
    { id: "n4", kind: "refund", title: `Legend · ${gwName(L - 2)} was cancelled`, body: "Only 2 managers entered, so your ₦10,000 was refunded.", date: at("2026-11-28T11:05:00Z"), unread: false },
    { id: "n5", kind: "prize", title: `You won Rookie · ${gwName(L - 2)}`, body: `1st of 1,388 with 96 points. ${formatNaira(prizeOf("rookie", L - 2))} is in your wallet.`, date: at("2026-11-25T07:40:00Z"), unread: false },
    { id: "n6", kind: "system", title: "Welcome to 9ja Fantasy", body: `Your FPL team ${me.team} is verified. Pick a room and good luck.`, date: at("2026-08-21T12:00:00Z"), unread: false },
  ];
  notifications.sort((a, b) => Date.parse(b.date) - Date.parse(a.date));

  // ----- Admin -----

  /** One gameweek across all rooms: entry fees taken, platform revenue kept (60% plus rounding), entries. */
  function gameweekTotals(event: number) {
    let feesKobo = 0;
    let revenueKobo = 0;
    let entryCount = 0;
    for (const r of rooms) {
      const c = contestResult(r.slug, event, 1);
      if (!c || c.status === "cancelled") continue;
      feesKobo += c.poolKobo;
      revenueKobo += c.poolKobo - c.perWinnerKobo * c.winners;
      entryCount += c.entrants;
    }
    return { feesKobo, revenueKobo, entries: entryCount };
  }

  /** Platform revenue per settled gameweek. The last few come from the contest tables; earlier weeks ramp up to them. */
  const revenueByGw = (() => {
    const rand = seeded("revenue");
    const settledEvents = Array.from({ length: lastSettled - (L - 5) + 1 }, (_, i) => L - 5 + i);
    const settled = settledEvents.map((event) => ({ event, revenueKobo: gameweekTotals(event).revenueKobo }));
    const base = settled[0].revenueKobo;
    const n = L - 6;
    const early = Array.from({ length: n }, (_, i) => {
      const factor = (0.42 + (0.522 * (i + 1)) / n) * (0.94 + rand() * 0.12);
      return { event: i + 1, revenueKobo: Math.round((base * factor) / 10_000) * 10_000 };
    });
    return [...early, ...settled];
  })();

  const adminContests: AdminContest[] = [
    ...rooms.map((r) => ({ event: N, status: "open" as const, entrants: r.next.entrants, r })),
    ...rooms.map((r) => ({ event: L, status: final ? ("settled" as const) : ("live" as const), entrants: r.live.entrants, r })),
    ...rooms.map((r) => ({ event: L - 1, status: "settled" as const, entrants: contestResult(r.slug, L - 1, 1)!.entrants, r })),
    { event: cancelled.event, status: "cancelled" as const, entrants: cancelled.entrants, r: room(cancelled.slug)! },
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

  const liveTotals = gameweekTotals(L);
  const lastTotals = gameweekTotals(L - 1);
  const pctChange = (a: number, b: number) => Math.round((a / b - 1) * 1000) / 10;
  // Many managers enter more than one room, so there are fewer players than entries.
  const playersFrom = (n: number) => Math.round(n * 0.78);
  const adminKpis = {
    ...ADMIN_STATIC,
    activeThisGw: playersFrom(liveTotals.entries),
    activeDelta: pctChange(liveTotals.entries, lastTotals.entries),
    poolsKobo: liveTotals.feesKobo,
    poolsDelta: pctChange(liveTotals.feesKobo, lastTotals.feesKobo),
    revenueSeasonKobo: revenueByGw.reduce((sum, r) => sum + r.revenueKobo, 0),
  };

  return {
    live: { event: L, name: gwName(L), final },
    next: { event: N, name: gwName(N) },
    rooms,
    room,
    leaderboard,
    contestResult,
    pastResults,
    entries,
    transactions,
    stats,
    notifications,
    unread: notifications.filter((n) => n.unread).length,
    revenueByGw,
    adminContests,
    adminKpis,
  };
}

export type SampleWorld = ReturnType<typeof buildWorld>;

const worlds = new Map<string, SampleWorld>();

/** The sample rooms, wallet and admin data for a given real gameweek. Cheap to call repeatedly. */
export function sampleWorld(ctx: SampleContext): SampleWorld {
  const key = JSON.stringify(ctx);
  let world = worlds.get(key);
  if (!world) {
    if (worlds.size > 100) worlds.clear();
    world = buildWorld(ctx);
    worlds.set(key, world);
  }
  return world;
}

/** The sample world on its own, as it was written (Gameweek 15). Used when FPL can't be reached. */
export const FALLBACK_CONTEXT: SampleContext = {
  live: TEMPLATE_LIVE,
  final: false,
  liveDeadline: new Date(TEMPLATE_DEADLINE).toISOString(),
  nextDeadline: null,
  me: { team: SAMPLE_TEAM.name, points: SAMPLE_TEAM.points },
};
