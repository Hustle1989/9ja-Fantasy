// Database schema (Drizzle). Conventions:
// - Money is integer kobo (₦1 = 100 kobo), never floats.
// - Column names are snake_case and the JS keys match them, so rows read by Drizzle
//   and rows streamed by Neon Realtime have identical shapes.
// - user_id columns hold the Neon Auth user id (uuid). There is deliberately no foreign
//   key into the neon_auth schema, which Neon manages.
import { sql } from "drizzle-orm";
import {
  bigint,
  boolean,
  check,
  date,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  serial,
  smallint,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";

const kobo = (name: string) => bigint(name, { mode: "number" });
const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();
const updatedAt = () => timestamp("updated_at", { withTimezone: true }).notNull().defaultNow();

// ---------- Enums ----------

export const userRole = pgEnum("user_role", ["user", "admin"]);
export const contestStatus = pgEnum("contest_status", ["open", "locked", "live", "settling", "settled", "cancelled"]);
export const ledgerType = pgEnum("ledger_type", [
  "deposit",
  "entry_fee",
  "prize",
  "refund",
  "withdrawal",
  "withdrawal_reversal",
  "adjustment",
]);
export const paymentStatus = pgEnum("payment_status", ["pending", "success", "failed", "abandoned"]);
export const withdrawalStatus = pgEnum("withdrawal_status", [
  "pending",
  "approved",
  "processing",
  "paid",
  "failed",
  "rejected",
]);

// ---------- Users ----------

export const profiles = pgTable("profiles", {
  user_id: uuid("user_id").primaryKey(),
  display_name: text("display_name"),
  avatar_url: text("avatar_url"),
  date_of_birth: date("date_of_birth"),
  role: userRole("role").notNull().default("user"),
  phone_verified: boolean("phone_verified").notNull().default(false),
  // FPL entry ids are per season: links are cleared when a new season starts.
  // fpl_team_id is set only once ownership is verified, so nobody can block a team by
  // claiming it without proving it. Until then the claimed id sits in fpl_pending_team_id.
  fpl_team_id: integer("fpl_team_id").unique(),
  fpl_pending_team_id: integer("fpl_pending_team_id"),
  fpl_team_name: text("fpl_team_name"),
  fpl_verify_code: text("fpl_verify_code"),
  fpl_verified_at: timestamp("fpl_verified_at", { withTimezone: true }),
  created_at: createdAt(),
  updated_at: updatedAt(),
});

// ---------- Rooms and contests ----------

export const rooms = pgTable("rooms", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  entry_fee_kobo: kobo("entry_fee_kobo").notNull(),
  sort: smallint("sort").notNull().default(0),
  active: boolean("active").notNull().default(true),
  created_at: createdAt(),
  updated_at: updatedAt(),
});

export const gameweeks = pgTable(
  "gameweeks",
  {
    id: serial("id").primaryKey(),
    season: text("season").notNull(), // e.g. "2026/27"
    event: smallint("event").notNull(), // FPL event id, 1–38
    name: text("name").notNull(),
    deadline_at: timestamp("deadline_at", { withTimezone: true }).notNull(),
    finished: boolean("finished").notNull().default(false),
    data_checked: boolean("data_checked").notNull().default(false),
    updated_at: updatedAt(),
  },
  (t) => [unique("gameweeks_season_event_key").on(t.season, t.event)],
);

export const contests = pgTable(
  "contests",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    room_id: integer("room_id")
      .notNull()
      .references(() => rooms.id),
    gameweek_id: integer("gameweek_id")
      .notNull()
      .references(() => gameweeks.id),
    status: contestStatus("status").notNull().default("open"),
    // Rules are copied onto each contest so later changes never rewrite history.
    entry_fee_kobo: kobo("entry_fee_kobo").notNull(),
    payout_bps: integer("payout_bps").notNull().default(4000), // 40% of the pool is paid out
    paid_fraction_bps: integer("paid_fraction_bps").notNull().default(3000), // top 30% of entrants
    max_winners: smallint("max_winners").notNull().default(10),
    min_entrants: smallint("min_entrants").notNull().default(3),
    entrant_count: integer("entrant_count").notNull().default(0),
    pool_kobo: kobo("pool_kobo").notNull().default(0),
    settled_at: timestamp("settled_at", { withTimezone: true }),
    created_at: createdAt(),
    updated_at: updatedAt(),
  },
  (t) => [
    unique("contests_room_gameweek_key").on(t.room_id, t.gameweek_id),
    index("contests_status_idx").on(t.status),
    check("contests_entrant_count_check", sql`${t.entrant_count} >= 0`),
  ],
);

export const entries = pgTable(
  "entries",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    contest_id: uuid("contest_id")
      .notNull()
      .references(() => contests.id),
    user_id: uuid("user_id").notNull(),
    fpl_team_id: integer("fpl_team_id").notNull(),
    live_points: integer("live_points"),
    final_points: integer("final_points"),
    rank: integer("rank"),
    prize_kobo: kobo("prize_kobo").notNull().default(0),
    created_at: createdAt(),
  },
  (t) => [
    unique("entries_contest_user_key").on(t.contest_id, t.user_id),
    index("entries_leaderboard_idx").on(t.contest_id, t.live_points.desc()),
    index("entries_user_idx").on(t.user_id, t.created_at),
  ],
);

// ---------- Cached FPL data ----------

export const fplClubs = pgTable("fpl_clubs", {
  id: integer("id").primaryKey(), // FPL team id
  code: integer("code").notNull(),
  name: text("name").notNull(),
  short_name: text("short_name").notNull(),
  updated_at: updatedAt(),
});

export const fplPlayers = pgTable("fpl_players", {
  id: integer("id").primaryKey(), // FPL element id
  club_id: integer("club_id").notNull(),
  web_name: text("web_name").notNull(),
  first_name: text("first_name").notNull(),
  second_name: text("second_name").notNull(),
  position: smallint("position").notNull(), // 1 GK, 2 DEF, 3 MID, 4 FWD
  photo: text("photo"),
  updated_at: updatedAt(),
});

export const fplPicks = pgTable(
  "fpl_picks",
  {
    fpl_team_id: integer("fpl_team_id").notNull(),
    gameweek_id: integer("gameweek_id")
      .notNull()
      .references(() => gameweeks.id),
    picks: jsonb("picks").notNull(),
    active_chip: text("active_chip"),
    transfer_cost: integer("transfer_cost").notNull().default(0),
    official_points: integer("official_points"), // set at settlement
    fetched_at: timestamp("fetched_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.fpl_team_id, t.gameweek_id] })],
);

export const fplLive = pgTable(
  "fpl_live",
  {
    gameweek_id: integer("gameweek_id")
      .notNull()
      .references(() => gameweeks.id),
    element_id: integer("element_id").notNull(),
    points: integer("points").notNull(),
    minutes: integer("minutes").notNull().default(0),
    updated_at: updatedAt(),
  },
  (t) => [primaryKey({ columns: [t.gameweek_id, t.element_id] })],
);

// ---------- Money ----------

export const wallets = pgTable(
  "wallets",
  {
    user_id: uuid("user_id").primaryKey(),
    balance_kobo: kobo("balance_kobo").notNull().default(0),
    updated_at: updatedAt(),
  },
  (t) => [check("wallets_balance_non_negative", sql`${t.balance_kobo} >= 0`)],
);

// Append-only. Every wallet balance change writes exactly one row here, in the same transaction.
export const ledger = pgTable(
  "ledger",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    user_id: uuid("user_id").notNull(),
    type: ledgerType("type").notNull(),
    amount_kobo: kobo("amount_kobo").notNull(), // signed: credits > 0, debits < 0
    reference: text("reference").notNull().unique(), // idempotency key
    contest_id: uuid("contest_id").references(() => contests.id),
    withdrawal_id: uuid("withdrawal_id"),
    memo: text("memo"),
    created_at: createdAt(),
  },
  (t) => [
    index("ledger_user_idx").on(t.user_id, t.created_at),
    check("ledger_amount_non_zero", sql`${t.amount_kobo} <> 0`),
  ],
);

export const payments = pgTable(
  "payments",
  {
    reference: text("reference").primaryKey(), // Paystack transaction reference
    user_id: uuid("user_id").notNull(),
    amount_kobo: kobo("amount_kobo").notNull(),
    status: paymentStatus("status").notNull().default("pending"),
    paystack_id: text("paystack_id"),
    raw: jsonb("raw"),
    created_at: createdAt(),
    paid_at: timestamp("paid_at", { withTimezone: true }),
  },
  (t) => [index("payments_user_idx").on(t.user_id, t.created_at)],
);

export const bankAccounts = pgTable("bank_accounts", {
  id: uuid("id").primaryKey().defaultRandom(),
  user_id: uuid("user_id").notNull().unique(), // one payout account per user in v1
  bank_code: text("bank_code").notNull(),
  bank_name: text("bank_name").notNull(),
  account_number: text("account_number").notNull(),
  account_name: text("account_name").notNull(),
  recipient_code: text("recipient_code"),
  created_at: createdAt(),
  updated_at: updatedAt(),
});

export const withdrawals = pgTable(
  "withdrawals",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    user_id: uuid("user_id").notNull(),
    bank_account_id: uuid("bank_account_id")
      .notNull()
      .references(() => bankAccounts.id),
    amount_kobo: kobo("amount_kobo").notNull(),
    status: withdrawalStatus("status").notNull().default("pending"),
    transfer_code: text("transfer_code"),
    failure_reason: text("failure_reason"),
    reviewed_by: uuid("reviewed_by"),
    reviewed_at: timestamp("reviewed_at", { withTimezone: true }),
    created_at: createdAt(),
    updated_at: updatedAt(),
  },
  (t) => [
    index("withdrawals_status_idx").on(t.status, t.created_at),
    index("withdrawals_user_idx").on(t.user_id, t.created_at),
    check("withdrawals_amount_positive", sql`${t.amount_kobo} > 0`),
  ],
);

// ---------- Misc ----------

export const notifications = pgTable(
  "notifications",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    user_id: uuid("user_id").notNull(),
    type: text("type").notNull(),
    title: text("title").notNull(),
    body: text("body"),
    read_at: timestamp("read_at", { withTimezone: true }),
    created_at: createdAt(),
  },
  (t) => [index("notifications_user_idx").on(t.user_id, t.created_at)],
);

// Cursor and health for each background job step, so runs are resumable.
export const jobState = pgTable("job_state", {
  job: text("job").primaryKey(),
  cursor: text("cursor"),
  last_run_at: timestamp("last_run_at", { withTimezone: true }),
  last_error: text("last_error"),
});
