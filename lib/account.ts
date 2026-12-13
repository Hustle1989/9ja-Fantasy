import "server-only";
import { desc, eq, sql } from "drizzle-orm";
import { getDb, schema } from "@/db";
import type { SessionUser } from "@/lib/auth/server";

const { profiles, wallets, ledger, entries } = schema;

/** Creates the user's profile and wallet on first sign-in. Safe to call on every request. */
export async function ensureAccount(user: SessionUser) {
  const db = getDb();
  await db.insert(profiles).values({ user_id: user.id, display_name: user.name || null }).onConflictDoNothing();
  await db.insert(wallets).values({ user_id: user.id }).onConflictDoNothing();
}

export async function getProfile(userId: string) {
  return getDb().query.profiles.findFirst({ where: eq(profiles.user_id, userId) });
}

/** Everything the dashboard needs, in one round of parallel queries. */
export async function getDashboard(userId: string) {
  const db = getDb();
  const [profile, wallet, winnings, entryCount, recent] = await Promise.all([
    db.query.profiles.findFirst({ where: eq(profiles.user_id, userId) }),
    db.query.wallets.findFirst({ where: eq(wallets.user_id, userId) }),
    db
      .select({ total: sql<number>`coalesce(sum(${ledger.amount_kobo}), 0)::bigint` })
      .from(ledger)
      .where(sql`${ledger.user_id} = ${userId} and ${ledger.type} = 'prize'`),
    db.$count(entries, eq(entries.user_id, userId)),
    db.select().from(ledger).where(eq(ledger.user_id, userId)).orderBy(desc(ledger.created_at)).limit(5),
  ]);

  return {
    profile,
    balanceKobo: wallet?.balance_kobo ?? 0,
    totalWinningsKobo: Number(winnings[0]?.total ?? 0),
    entryCount,
    recentTransactions: recent,
  };
}
