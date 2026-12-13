import "server-only";
import { and, asc, desc, eq, gt, inArray, sql } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { lockWallet, postLedger } from "@/lib/wallet";

const { rooms, contests, gameweeks, entries, profiles } = schema;

type ContestStatus = (typeof schema.contestStatus.enumValues)[number];
const ACTIVE: ContestStatus[] = ["open", "locked", "live", "settling"];

export type ContestRow = typeof contests.$inferSelect;
export type GameweekInfo = { id: number; event: number; name: string; deadline_at: Date; finished: boolean; data_checked: boolean };
export type ContestWithGw = { contest: ContestRow; gw: GameweekInfo };

const gwColumns = {
  id: gameweeks.id,
  event: gameweeks.event,
  name: gameweeks.name,
  deadline_at: gameweeks.deadline_at,
  finished: gameweeks.finished,
  data_checked: gameweeks.data_checked,
};

/** What a visitor should see for a contest right now. */
export type Phase = "open" | "closed" | "live" | "final" | "cancelled";
export function contestPhase(c: Pick<ContestRow, "status">, gw: Pick<GameweekInfo, "deadline_at">, now = new Date()): Phase {
  switch (c.status) {
    case "open":
      // Entries close at the deadline even if the background job hasn't locked the room yet.
      return gw.deadline_at > now ? "open" : "closed";
    case "locked":
      return "closed";
    case "live":
    case "settling":
      return "live";
    case "settled":
      return "final";
    case "cancelled":
      return "cancelled";
  }
}

/** Every active room with its open contest (next gameweek) and its in-play contest, if any. */
export async function getRoomsOverview() {
  const db = getDb();
  const [roomRows, contestRows] = await Promise.all([
    db.select().from(rooms).where(eq(rooms.active, true)).orderBy(asc(rooms.sort)),
    db
      .select({ contest: contests, gw: gwColumns })
      .from(contests)
      .innerJoin(gameweeks, eq(gameweeks.id, contests.gameweek_id))
      .where(inArray(contests.status, ACTIVE))
      .orderBy(asc(gameweeks.deadline_at)),
  ]);
  return roomRows.map((room) => {
    const mine = contestRows.filter((r) => r.contest.room_id === room.id);
    return {
      room,
      open: mine.find((r) => r.contest.status === "open") ?? null,
      inPlay: mine.find((r) => r.contest.status !== "open") ?? null,
    };
  });
}

export async function getRoomBySlug(slug: string) {
  return getDb().query.rooms.findFirst({ where: and(eq(rooms.slug, slug), eq(rooms.active, true)) });
}

/** A room's recent contests, newest first, plus the viewer's entries in them. */
export async function getRoomContests(roomId: number, userId: string | null) {
  const db = getDb();
  const list = await db
    .select({ contest: contests, gw: gwColumns })
    .from(contests)
    .innerJoin(gameweeks, eq(gameweeks.id, contests.gameweek_id))
    .where(eq(contests.room_id, roomId))
    .orderBy(desc(gameweeks.deadline_at))
    .limit(12);

  const mine = new Map<string, typeof entries.$inferSelect>();
  if (userId && list.length) {
    const rows = await db
      .select()
      .from(entries)
      .where(and(eq(entries.user_id, userId), inArray(entries.contest_id, list.map((r) => r.contest.id))));
    for (const e of rows) mine.set(e.contest_id, e);
  }
  return { list, mine };
}

export async function getContestByEvent(roomId: number, event: number) {
  const [row] = await getDb()
    .select({ contest: contests, gw: gwColumns })
    .from(contests)
    .innerJoin(gameweeks, eq(gameweeks.id, contests.gameweek_id))
    .where(and(eq(contests.room_id, roomId), eq(gameweeks.event, event)))
    .orderBy(desc(gameweeks.deadline_at))
    .limit(1);
  return row ?? null;
}

export type LeaderRow = {
  id: string;
  team: string;
  points: number | null;
  rank: number | null;
  prize_kobo: number;
  is_me: boolean;
};

/**
 * Top of a contest's table plus the viewer's own row. Shows FPL team names only,
 * never account names or emails.
 */
export async function getLeaderboard(contest: ContestRow, userId: string | null, limit = 50) {
  const db = getDb();
  const points = sql<number | null>`coalesce(${entries.final_points}, ${entries.live_points})`;
  const select = {
    id: entries.id,
    user_id: entries.user_id,
    fpl_team_id: entries.fpl_team_id,
    team: profiles.fpl_team_name,
    points,
    stored_rank: entries.rank,
    prize_kobo: entries.prize_kobo,
  };
  const top = await db
    .select(select)
    .from(entries)
    .leftJoin(profiles, eq(profiles.user_id, entries.user_id))
    .where(eq(entries.contest_id, contest.id))
    .orderBy(sql`${points} desc nulls last`, asc(entries.created_at))
    .limit(limit);

  const settled = contest.status === "settled";
  const toRow = (r: (typeof top)[number], rank: number | null): LeaderRow => ({
    id: r.id,
    team: r.team ?? `FPL team ${r.fpl_team_id}`,
    points: r.points === null ? null : Number(r.points),
    rank: settled ? r.stored_rank : rank,
    prize_kobo: r.prize_kobo,
    is_me: r.user_id === userId,
  });

  // Competition ranking ("1, 2, 2, 4") while scores are live.
  const rows = top.map((r, i) => {
    if (r.points === null) return toRow(r, null);
    const first = top.findIndex((x) => x.points !== null && Number(x.points) === Number(r.points));
    return toRow(r, (first === -1 ? i : first) + 1);
  });

  let me: LeaderRow | null = null;
  if (userId && !rows.some((r) => r.is_me)) {
    const [mine] = await db
      .select(select)
      .from(entries)
      .leftJoin(profiles, eq(profiles.user_id, entries.user_id))
      .where(and(eq(entries.contest_id, contest.id), eq(entries.user_id, userId)))
      .limit(1);
    if (mine) {
      let rank: number | null = null;
      if (mine.points !== null) {
        const ahead = await db.$count(entries, and(eq(entries.contest_id, contest.id), sql`${points} > ${mine.points}`));
        rank = ahead + 1;
      }
      me = toRow(mine, rank);
    }
  }
  return { rows, me };
}

/** The viewer's recent entries across all rooms, for the dashboard. */
export async function getUserEntries(userId: string, limit = 10) {
  return getDb()
    .select({
      id: entries.id,
      live_points: entries.live_points,
      final_points: entries.final_points,
      rank: entries.rank,
      prize_kobo: entries.prize_kobo,
      contest: { status: contests.status, entrant_count: contests.entrant_count },
      room: { slug: rooms.slug, name: rooms.name },
      gw: { event: gameweeks.event, name: gameweeks.name, deadline_at: gameweeks.deadline_at },
    })
    .from(entries)
    .innerJoin(contests, eq(contests.id, entries.contest_id))
    .innerJoin(rooms, eq(rooms.id, contests.room_id))
    .innerJoin(gameweeks, eq(gameweeks.id, contests.gameweek_id))
    .where(eq(entries.user_id, userId))
    .orderBy(desc(gameweeks.deadline_at), asc(rooms.sort))
    .limit(limit);
}

export type JoinResult =
  | { ok: true; roomName: string; gameweekName: string }
  | { ok: false; reason: "no_team" | "closed" | "already" }
  | { ok: false; reason: "insufficient"; balanceKobo: number; feeKobo: number };

/**
 * Enters the user's verified FPL team into the room's open contest and takes the
 * fee from their wallet, all in one transaction. Locks the contest row first, then
 * the wallet (the same order the lock and settlement jobs use).
 */
export async function joinRoom(userId: string, slug: string): Promise<JoinResult> {
  const db = getDb();
  const profile = await db.query.profiles.findFirst({ where: eq(profiles.user_id, userId) });
  if (!profile?.fpl_team_id || !profile.fpl_verified_at) return { ok: false, reason: "no_team" };
  const teamId = profile.fpl_team_id;

  return db.transaction(async (tx): Promise<JoinResult> => {
    const [row] = await tx
      .select({ contest: contests, room_name: rooms.name, gw_name: gameweeks.name })
      .from(contests)
      .innerJoin(rooms, eq(rooms.id, contests.room_id))
      .innerJoin(gameweeks, eq(gameweeks.id, contests.gameweek_id))
      .where(
        and(
          eq(rooms.slug, slug),
          eq(rooms.active, true),
          eq(contests.status, "open"),
          gt(gameweeks.deadline_at, sql`now()`),
        ),
      )
      .orderBy(asc(gameweeks.deadline_at))
      .limit(1)
      .for("update", { of: contests });
    if (!row) return { ok: false, reason: "closed" };
    const c = row.contest;

    const already = await tx.$count(entries, and(eq(entries.contest_id, c.id), eq(entries.user_id, userId)));
    if (already > 0) return { ok: false, reason: "already" };

    const balance = await lockWallet(tx, userId);
    if (balance < c.entry_fee_kobo) {
      return { ok: false, reason: "insufficient", balanceKobo: balance, feeKobo: c.entry_fee_kobo };
    }

    const [entry] = await tx
      .insert(entries)
      .values({ contest_id: c.id, user_id: userId, fpl_team_id: teamId })
      .returning({ id: entries.id });
    await postLedger(tx, {
      userId,
      type: "entry_fee",
      amountKobo: -c.entry_fee_kobo,
      reference: `entry:${entry.id}`,
      contestId: c.id,
      memo: `${row.room_name} · ${row.gw_name}`,
    });
    await tx
      .update(contests)
      .set({
        entrant_count: sql`${contests.entrant_count} + 1`,
        pool_kobo: sql`${contests.pool_kobo} + ${c.entry_fee_kobo}`,
        updated_at: sql`now()`,
      })
      .where(eq(contests.id, c.id));
    return { ok: true, roomName: row.room_name, gameweekName: row.gw_name };
  });
}
