import "server-only";
import { createNeonAuth } from "@neon/auth/next/server";
import * as Sentry from "@sentry/nextjs";
import { getEnv } from "@/lib/env";

let auth: ReturnType<typeof createNeonAuth> | undefined;

/** Lazily created: createNeonAuth checks the cookie secret when constructed. */
export function getAuth() {
  return (auth ??= createNeonAuth({
    baseUrl: getEnv().NEON_AUTH_BASE_URL,
    cookies: { secret: getEnv().NEON_AUTH_COOKIE_SECRET },
  }));
}

/**
 * The signed-in user, or null. Call this first in every Server Component data path,
 * Server Action and Route Handler: the proxy redirect is for UX, not the security boundary.
 */
export async function getUser() {
  const { data, error } = await getAuth().getSession();
  if (error) console.warn("[auth] getSession failed", error.code);
  const user = data?.user ?? null;
  // Tag this request's errors with the user id only (no email/IP), so issues can be traced to an account.
  Sentry.setUser(user ? { id: user.id } : null);
  return user;
}

export type SessionUser = NonNullable<Awaited<ReturnType<typeof getUser>>>;
