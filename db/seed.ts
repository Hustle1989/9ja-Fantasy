// Seeds reference data. Safe to run repeatedly: existing rows are left alone,
// so fees an admin has changed are not overwritten.
// Run: npm run db:seed
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { withStrictSsl } from "../lib/db-url";
import { ROOM_DEFAULTS } from "../lib/rooms";
import { rooms } from "./schema";

async function main() {
  const url = process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  const pool = new Pool({ connectionString: withStrictSsl(url) });
  const db = drizzle({ client: pool });

  const inserted = await db
    .insert(rooms)
    .values(ROOM_DEFAULTS.map(({ slug, name, entry_fee_kobo, sort }) => ({ slug, name, entry_fee_kobo, sort })))
    .onConflictDoNothing({ target: rooms.slug })
    .returning({ slug: rooms.slug });

  console.log(`Rooms seeded: ${inserted.length} new (${ROOM_DEFAULTS.length - inserted.length} already existed)`);
  await pool.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
