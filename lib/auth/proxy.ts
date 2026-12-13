// INACTIVE while the app runs as a UI-only design preview (sample data, no auth).
// To turn sign-in protection back on, move this file back to the project root as proxy.ts.

import type { NextRequest } from "next/server";
import { getAuth } from "@/lib/auth/server";

// Pages anyone can see. Everything else redirects signed-out visitors to sign-in.
// Entries match the exact path and its sub-paths. Webhook and cron routes are listed
// here because they authenticate themselves (signatures / shared secret), not by session.
const PUBLIC_ROUTES = [
  "/",
  "/rooms",
  "/responsible-play",
  "/terms",
  "/privacy",
  "/api/webhooks",
  "/api/cron",
  "/robots.txt",
  "/sitemap.xml",
];

let middleware: ReturnType<ReturnType<typeof getAuth>["middleware"]> | undefined;

export default function proxy(request: NextRequest) {
  // Server Actions check the session themselves and return a typed error.
  if (request.headers.has("next-action")) return;
  middleware ??= getAuth().middleware({ loginUrl: "/auth/sign-in", publicRoutes: PUBLIC_ROUTES });
  return middleware(request);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|svg|webp|ico|txt)$).*)"],
};
