// The gameweek engine. One idempotent "tick" (every ~5 minutes) moves every contest
// through its life:  open → locked → live → settled   (or open → cancelled + refunds).
// Every step is safe to re-run: money moves only through ledger rows with unique
// references, and status changes happen under a row lock on the contest.
import { and, asc, eq, inArray, isNull, lte, sql } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { FplNotFoundError, fpl, mapLimit } from "@/lib/fpl/client";
import { officialPoints, seasonLabel } from "@/lib/fpl/schemas";
import { computePayouts } from "@/lib/payout";
import { postLedger, type Db } from "@/lib/wallet";

const { rooms, contests, gameweeks, entries, fplClubs, fplPlayers, fplPicks, fplLive, jobState } = schema;

const FPL_BATCH = 200; // FPL calls per step per tick
const FPL_CONCURRENCY = 4;

export type TickSummary = {
  ran: boolean;
  bootstrap?: "synced" | "skipped";
  opened: number;
  locked: number;
  cancelled: number;
  picksFetched: number;
  liveGameweeks: number;
  officialFetched: number;
  settled: number;
  errors: { step: string; message: string }[];
};

type OnError = (step: string, err: unknown) => void;

/** Claims a job for `minutes`; false if it ran more recently than that. */
async function due(db: Db, job: string, minutes: number): Promise<boolean> {
  await db.insert(jobState).values({ job }).onConflictDoNothing();
  const rows = await db
    .update(jobState)
    .set({ last_run_at: sql`now()` })
    .where(
      and(
        eq(jobState.job, job),
        sql`(${jobState.last_run_at} is null or ${jobState.last_run_at} < now() - make_interval(mins => ${minutes}::int))`,
      ),
    )
    .returning({ job: jobState.job });
  return rows.length > 0;
}

// A lease instead of an advisory lock: the pooled Neon connection can't hold session locks.
async function acquireLease(db: Db): Promise<boolean> {
  await db.insert(jobState).values({ job: "tick" }).onConflictDoNothing();
  const rows = await db
    .update(jobState)
    .set({ cursor: sql`(now() + interval '10 minutes')::text`, last_run_at: sql`now()` })
    .where(and(eq(jobState.job, "tick"), sql`(${jobState.cursor} is null or ${jobState.cursor}::timestamptz < now())`))
    .returning({ job: jobState.job });
  return rows.length > 0;
}

async function releaseLease(db: Db, error: string | null) {
  await db.update(jobState).set({ cursor: null, last_error: error }).where(eq(jobState.job, "tick"));
}

// ---------- 1. FPL reference data ----------

export async function syncFpl(db: Db, { force = false } = {}): Promise<"synced" | "skipped"> {
  if (!force && !(await due(db, "fpl_bootstrap", 10))) return "skipped";
  const b = await fpl.bootstrap();
  const season = seasonLabel(b.events);

  await db
    .insert(gameweeks)
    .values(
      b.events.map((e) => ({
        season,
        event: e.id,
        name: e.name,
        deadline_at: new Date(e.deadline_time),
        finished: e.finished,
        data_checked: e.data_checked,
      })),
    )
    .onConflictDoUpdate({
      target: [gameweeks.season, gameweeks.event],
      set: {
        name: sql`excluded.name`,
        deadline_at: sql`excluded.deadline_at`,
        finished: sql`excluded.finished`,
        data_checked: sql`excluded.data_checked`,
        updated_at: sql`now()`,
      },
    });

  if (force || (await due(db, "fpl_players", 360))) {
    await db
      .insert(fplClubs)
      .values(b.teams.map((t) => ({ id: t.id, code: t.code, name: t.name, short_name: t.short_name })))
      .onConflictDoUpdate({
        target: fplClubs.id,
        set: { code: sql`excluded.code`, name: sql`excluded.name`, short_name: sql`excluded.short_name`, updated_at: sql`now()` },
      });
    for (let i = 0; i < b.elements.length; i += 300) {
      await db
        .insert(fplPlayers)
        .values(
          b.elements.slice(i, i + 300).map((p) => ({
            id: p.id,
            club_id: p.team,
            web_name: p.web_name,
            first_name: p.first_name,
            second_name: p.second_name,
            position: p.element_type,
            photo: p.photo,
          })),
        )
        .onConflictDoUpdate({
          target: fplPlayers.id,
          set: {
            club_id: sql`excluded.club_id`,
            web_name: sql`excluded.web_name`,
            first_name: sql`excluded.first_name`,
            second_name: sql`excluded.second_name`,
            position: sql`excluded.position`,
            photo: sql`excluded.photo`,
            updated_at: sql`now()`,
          },
        });
    }
  }
  return "synced";
}

// ---------- 2. Open the next gameweek in every active room ----------

export async function openContests(db: Db): Promise<number> {
  const [next] = await db
    .select({ id: gameweeks.id })
    .from(gameweeks)
    .where(sql`${gameweeks.deadline_at} > now()`)
    .orderBy(asc(gameweeks.deadline_at))
    .limit(1);
  if (!next) return 0;
  const active = await db.select().from(rooms).where(eq(rooms.active, true));
  if (active.length === 0) return 0;
  const inserted = await db
    .insert(contests)
    .values(active.map((r) => ({ room_id: r.id, gameweek_id: next.id, entry_fee_kobo: r.entry_fee_kobo })))
    .onConflictDoNothing({ target: [contests.room_id, contests.gameweek_id] })
    .returning({ id: contests.id });
  return inserted.length;
}

// ---------- 3. Close entries at the deadline; refund rooms that didn't fill ----------

export async function lockDueContests(db: Db): Promise<{ locked: number; cancelled: number }> {
  const due = await db
    .select({ id: contests.id })
    .from(contests)
    .innerJoin(gameweeks, eq(gameweeks.id, contests.gameweek_id))
    .where(and(eq(contests.status, "open"), lte(gameweeks.deadline_at, sql`now()`)));

  let locked = 0;
  let cancelled = 0;
  for (const { id } of due) {
    const outcome = await db.transaction(async (tx) => {
      const [c] = await tx
        .select()
        .from(contests)
        .where(and(eq(contests.id, id), eq(contests.status, "open")))
        .for("update");
      if (!c) return null;
      if (c.entrant_count >= c.min_entrants) {
        await tx.update(contests).set({ status: "locked", updated_at: sql`now()` }).where(eq(contests.id, id));
        return "locked" as const;
      }
      const list = await tx.select().from(entries).where(eq(entries.contest_id, id));
      for (const e of list) {
        await postLedger(tx, {
          userId: e.user_id,
          type: "refund",
          amountKobo: c.entry_fee_kobo,
          reference: `refund:${e.id}`,
          contestId: id,
          memo: `Room cancelled: fewer than ${c.min_entrants} entrants`,
        });
      }
      await tx.update(contests).set({ status: "cancelled", updated_at: sql`now()` }).where(eq(contests.id, id));
      return "cancelled" as const;
    });
    if (outcome === "locked") locked++;
    if (outcome === "cancelled") cancelled++;
  }
  return { locked, cancelled };
}

// ---------- 4. Fetch each entered team's picks once per gameweek ----------

export async function fetchPicks(db: Db, onError: OnError): Promise<number> {
  const todo = await db
    .selectDistinct({ team: entries.fpl_team_id, gwId: contests.gameweek_id, event: gameweeks.event })
    .from(entries)
    .innerJoin(contests, eq(contests.id, entries.contest_id))
    .innerJoin(gameweeks, eq(gameweeks.id, contests.gameweek_id))
    .leftJoin(fplPicks, and(eq(fplPicks.fpl_team_id, entries.fpl_team_id), eq(fplPicks.gameweek_id, contests.gameweek_id)))
    .where(and(inArray(contests.status, ["locked", "live"]), isNull(fplPicks.fpl_team_id)))
    .limit(FPL_BATCH);

  let fetched = 0;
  await mapLimit(todo, FPL_CONCURRENCY, async (t) => {
    try {
      let row: { picks: { element: number; multiplier: number }[]; active_chip: string | null; transfer_cost: number };
      try {
        const p = await fpl.picks(t.team, t.event);
        row = {
          picks: p.picks.map(({ element, multiplier }) => ({ element, multiplier })),
          active_chip: p.active_chip,
          transfer_cost: p.entry_history.event_transfers_cost,
        };
      } catch (err) {
        if (!(err instanceof FplNotFoundError)) throw err;
        row = { picks: [], active_chip: null, transfer_cost: 0 }; // no team this gameweek: scores 0
      }
      await db.insert(fplPicks).values({ fpl_team_id: t.team, gameweek_id: t.gwId, ...row }).onConflictDoNothing();
      fetched++;
    } catch (err) {
      onError("picks", err);
    }
  });

  // A contest goes live once every entrant's picks are stored.
  await db.execute(sql`
    update contests c set status = 'live', updated_at = now()
    where c.status = 'locked' and not exists (
      select 1 from entries e
      left join fpl_picks p on p.fpl_team_id = e.fpl_team_id and p.gameweek_id = c.gameweek_id
      where e.contest_id = c.id and p.fpl_team_id is null
    )`);
  return fetched;
}

// ---------- 5. Live scores (an estimate: no automatic substitutions) ----------

export async function updateLiveScores(db: Db): Promise<number> {
  const live = await db
    .selectDistinct({ gwId: gameweeks.id, event: gameweeks.event })
    .from(contests)
    .innerJoin(gameweeks, eq(gameweeks.id, contests.gameweek_id))
    .where(eq(contests.status, "live"));

  let updated = 0;
  for (const g of live) {
    if (!(await due(db, `fpl_live:${g.gwId}`, 3))) continue;
    const data = await fpl.live(g.event);
    if (data.elements.length) {
      await db
        .insert(fplLive)
        .values(data.elements.map((e) => ({ gameweek_id: g.gwId, element_id: e.id, points: e.stats.total_points, minutes: e.stats.minutes })))
        .onConflictDoUpdate({
          target: [fplLive.gameweek_id, fplLive.element_id],
          set: { points: sql`excluded.points`, minutes: sql`excluded.minutes`, updated_at: sql`now()` },
        });
    }
    await db.execute(sql`
      update entries e set live_points = s.pts
      from (
        select p.fpl_team_id,
               coalesce(sum((pk->>'multiplier')::int * coalesce(l.points, 0)), 0)::int - p.transfer_cost as pts
        from fpl_picks p
        left join lateral jsonb_array_elements(p.picks) pk on true
        left join fpl_live l on l.gameweek_id = p.gameweek_id and l.element_id = (pk->>'element')::int
        where p.gameweek_id = ${g.gwId}
        group by p.fpl_team_id, p.transfer_cost
      ) s, contests c
      where e.contest_id = c.id and c.gameweek_id = ${g.gwId} and c.status = 'live' and e.fpl_team_id = s.fpl_team_id`);
    updated++;
  }
  return updated;
}

// ---------- 6. Official points once FPL has checked the gameweek's data ----------

export async function fetchOfficialPoints(db: Db, onError: OnError): Promise<number> {
  const todo = await db.execute<{ fpl_team_id: number; gameweek_id: number; event: number }>(sql`
    select distinct p.fpl_team_id, p.gameweek_id, g.event
    from fpl_picks p
    join gameweeks g on g.id = p.gameweek_id
    where p.official_points is null and g.finished and g.data_checked
      and exists (
        select 1 from contests c join entries e on e.contest_id = c.id
        where c.gameweek_id = p.gameweek_id and c.status = 'live' and e.fpl_team_id = p.fpl_team_id
      )
    limit ${FPL_BATCH}`);

  let fetched = 0;
  await mapLimit(todo.rows, FPL_CONCURRENCY, async (t) => {
    try {
      let pts = 0;
      try {
        pts = officialPoints(await fpl.picks(t.fpl_team_id, t.event));
      } catch (err) {
        if (!(err instanceof FplNotFoundError)) throw err;
      }
      await db
        .update(fplPicks)
        .set({ official_points: pts })
        .where(and(eq(fplPicks.fpl_team_id, t.fpl_team_id), eq(fplPicks.gameweek_id, t.gameweek_id)));
      fetched++;
    } catch (err) {
      onError("official", err);
    }
  });
  return fetched;
}

// ---------- 7. Settle: rank on official points and pay prizes ----------

export async function settleContests(db: Db): Promise<number> {
  const ready = await db.execute<{ id: string }>(sql`
    select c.id from contests c
    join gameweeks g on g.id = c.gameweek_id
    where c.status = 'live' and g.finished and g.data_checked
      and not exists (
        select 1 from entries e
        left join fpl_picks p on p.fpl_team_id = e.fpl_team_id and p.gameweek_id = c.gameweek_id
        where e.contest_id = c.id and p.official_points is null
      )`);

  let settled = 0;
  for (const { id } of ready.rows) {
    const done = await db.transaction(async (tx) => {
      const [c] = await tx
        .select({ contest: contests, room_name: rooms.name, gw_name: gameweeks.name })
        .from(contests)
        .innerJoin(rooms, eq(rooms.id, contests.room_id))
        .innerJoin(gameweeks, eq(gameweeks.id, contests.gameweek_id))
        .where(and(eq(contests.id, id), eq(contests.status, "live")))
        .for("update", { of: contests });
      if (!c) return false;

      await tx.execute(sql`
        update entries e set final_points = p.official_points
        from fpl_picks p
        where e.contest_id = ${id} and p.fpl_team_id = e.fpl_team_id and p.gameweek_id = ${c.contest.gameweek_id}`);

      const list = await tx
        .select({ id: entries.id, user_id: entries.user_id, points: entries.final_points })
        .from(entries)
        .where(eq(entries.contest_id, id))
        .orderBy(asc(entries.created_at));
      const placed = computePayouts(
        list.map((e) => ({ id: e.id, points: e.points ?? 0 })),
        c.contest,
      );

      if (placed.length) {
        const payload = JSON.stringify(placed.map((p) => ({ id: p.id, rank: p.rank, prize: p.prize_kobo })));
        await tx.execute(sql`
          update entries e set rank = (v->>'rank')::int, prize_kobo = (v->>'prize')::bigint
          from jsonb_array_elements(${payload}::jsonb) v
          where e.id = (v->>'id')::uuid`);
      }

      const owner = new Map(list.map((e) => [e.id, e.user_id]));
      for (const p of placed) {
        if (p.prize_kobo <= 0) continue;
        await postLedger(tx, {
          userId: owner.get(p.id)!,
          type: "prize",
          amountKobo: p.prize_kobo,
          reference: `prize:${p.id}`,
          contestId: id,
          memo: `${c.room_name} · ${c.gw_name} · rank ${p.rank}`,
        });
      }
      await tx
        .update(contests)
        .set({ status: "settled", settled_at: sql`now()`, updated_at: sql`now()` })
        .where(eq(contests.id, id));
      return true;
    });
    if (done) settled++;
  }
  return settled;
}

// ---------- The tick ----------

export async function runTick({ onError = () => {} }: { onError?: OnError } = {}): Promise<TickSummary> {
  const db = getDb();
  const summary: TickSummary = {
    ran: false,
    opened: 0,
    locked: 0,
    cancelled: 0,
    picksFetched: 0,
    liveGameweeks: 0,
    officialFetched: 0,
    settled: 0,
    errors: [],
  };
  if (!(await acquireLease(db))) return summary;
  summary.ran = true;

  const errorsFrom = (step: string): OnError => (s, err) => {
    summary.errors.push({ step: s || step, message: err instanceof Error ? err.message : String(err) });
    onError(s || step, err);
  };
  const step = async (name: string, fn: () => Promise<void>) => {
    try {
      await fn();
    } catch (err) {
      errorsFrom(name)(name, err);
    }
  };

  // Locking first: it only needs stored deadlines, so it works even if FPL is down.
  await step("lock", async () => void Object.assign(summary, await lockDueContests(db)));
  await step("bootstrap", async () => void (summary.bootstrap = await syncFpl(db)));
  await step("open", async () => void (summary.opened = await openContests(db)));
  await step("picks", async () => void (summary.picksFetched = await fetchPicks(db, errorsFrom("picks"))));
  await step("live", async () => void (summary.liveGameweeks = await updateLiveScores(db)));
  await step("official", async () => void (summary.officialFetched = await fetchOfficialPoints(db, errorsFrom("official"))));
  await step("settle", async () => void (summary.settled = await settleContests(db)));

  await releaseLease(db, summary.errors.length ? summary.errors.map((e) => `${e.step}: ${e.message}`).join("; ").slice(0, 2000) : null);
  return summary;
}
