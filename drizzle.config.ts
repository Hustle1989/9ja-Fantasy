import { defineConfig } from "drizzle-kit";
import { withStrictSsl } from "./lib/db-url";

// Locally, load the Neon branch env written by `neon checkout` / `neon env pull`.
// In CI the variables come from the environment instead.
try {
  process.loadEnvFile(".env.local");
} catch {}

export default defineConfig({
  schema: "./db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  // Migrations use the direct (unpooled) connection.
  dbCredentials: { url: withStrictSsl(process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL ?? "") },
  // Never touch the neon_auth schema that Neon manages.
  schemaFilter: ["public"],
});
