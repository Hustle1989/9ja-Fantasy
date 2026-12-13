import "server-only";
import { and, desc, eq, sql } from "drizzle-orm";
import { getDb, schema } from "@/db";

const { wallets, ledger, contests, rooms, gameweeks } = schema;

export type Db = ReturnType<typeof getDb>;
export type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0];
type LedgerType = (typeof schema.ledgerType.enumValues)[number];

/**
 * The only way money moves. Writes one ledger row and changes the wallet balance in
 * the caller's transaction. `reference` is the idempotency key: posting the same
 * reference twice is a no-op that returns false. A debit that would take the balance
 * below zero violates a check constraint and aborts the whole transaction.
 */
export async function postLedger(
  tx: Tx,
  entry: { userId: string; type: LedgerType; amountKobo: number; reference: string; contestId?: string; memo?: string },
): Promise<boolean> {
  if (!Number.isSafeInteger(entry.amountKobo) || entry.amountKobo === 0) {
    throw new Error(`Invalid ledger amount: ${entry.amountKobo}`);
  }
  const inserted = await tx
    .insert(ledger)
    .values({
      user_id: entry.userId,
      type: entry.type,
      amount_kobo: entry.amountKobo,
      reference: entry.reference,
      contest_id: entry.contestId,
      memo: entry.memo,
    })
    .onConflictDoNothing({ target: ledger.reference })
    .returning({ id: ledger.id });
  if (inserted.length === 0) return false;

  await tx.insert(wallets).values({ user_id: entry.userId }).onConflictDoNothing();
  await tx
    .update(wallets)
    .set({ balance_kobo: sql`${wallets.balance_kobo} + ${entry.amountKobo}`, updated_at: sql`now()` })
    .where(eq(wallets.user_id, entry.userId));
  return true;
}

/** Locks the wallet row for the rest of the transaction and returns its balance. */
export async function lockWallet(tx: Tx, userId: string): Promise<number> {
  await tx.insert(wallets).values({ user_id: userId }).onConflictDoNothing();
  const [row] = await tx
    .select({ balance: wallets.balance_kobo })
    .from(wallets)
    .where(eq(wallets.user_id, userId))
    .for("update");
  return row?.balance ?? 0;
}

export async function getBalance(userId: string): Promise<number> {
  const row = await getDb().query.wallets.findFirst({ where: eq(wallets.user_id, userId) });
  return row?.balance_kobo ?? 0;
}

/** Wallet history with the room and gameweek each entry, prize or refund belongs to. */
export async function getLedger(userId: string, limit = 50) {
  return getDb()
    .select({
      id: ledger.id,
      type: ledger.type,
      amount_kobo: ledger.amount_kobo,
      memo: ledger.memo,
      created_at: ledger.created_at,
      room_name: rooms.name,
      gameweek_name: gameweeks.name,
    })
    .from(ledger)
    .leftJoin(contests, eq(contests.id, ledger.contest_id))
    .leftJoin(rooms, eq(rooms.id, contests.room_id))
    .leftJoin(gameweeks, eq(gameweeks.id, contests.gameweek_id))
    .where(and(eq(ledger.user_id, userId)))
    .orderBy(desc(ledger.created_at))
    .limit(limit);
}

export type LedgerRow = Awaited<ReturnType<typeof getLedger>>[number];
