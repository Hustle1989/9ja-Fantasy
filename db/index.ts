import "server-only";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { withStrictSsl } from "@/lib/db-url";
import { getEnv } from "@/lib/env";
import * as schema from "./schema";

function create() {
  // Pooled Neon connection string; the app server keeps a small pool of its own.
  const pool = new Pool({ connectionString: withStrictSsl(getEnv().DATABASE_URL), max: 10 });
  return drizzle({ client: pool, schema });
}

let db: ReturnType<typeof create> | undefined;

/** Created on first use, not at import, so `next build` works without secrets. */
export function getDb() {
  return (db ??= create());
}

export { schema };
