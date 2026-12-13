// Shared Sentry settings for the browser, Node and edge runtimes.
// The DSN is public by design; leaving NEXT_PUBLIC_SENTRY_DSN unset disables Sentry (e.g. in CI).

export const sentryBase = {
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  environment: process.env.NEXT_PUBLIC_SENTRY_ENVIRONMENT ?? process.env.NODE_ENV,
  // Traces: everything in development, 10% in production. Tune with usage.
  tracesSampleRate: process.env.NODE_ENV === "development" ? 1.0 : 0.1,
  // This app handles money and bank details, so collect less than the SDK default:
  // no request/response bodies, no SQL parameter values, no cookies, no inferred IP.
  // We attach only the user id ourselves with Sentry.setUser({ id }).
  dataCollection: {
    userInfo: false,
    cookies: false,
    httpBodies: [],
    databaseQueryData: false,
    stackFrameVariables: { deny: ["account", "bank", "bvn", "nin", "phone", "email", "otp", "card"] },
  },
};
