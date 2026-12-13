// Neon connection strings use `sslmode=require`. pg v8 already treats that as `verify-full`
// (encrypted, with the server's certificate and hostname checked) but warns that pg v9 will
// switch to libpq's weaker meaning. Pin the current, stricter behaviour explicitly.
// Modes that don't use certificate checking (`disable`, `allow`, e.g. a local Postgres) are left alone.
const UPGRADE_TO_VERIFY_FULL = new Set(["prefer", "require", "verify-ca"]);

export function withStrictSsl(connectionString: string): string {
  if (!connectionString) return connectionString;
  const url = new URL(connectionString);
  const mode = url.searchParams.get("sslmode");
  if (mode && UPGRADE_TO_VERIFY_FULL.has(mode)) {
    url.searchParams.set("sslmode", "verify-full");
  }
  return url.toString();
}
