import { withSentryConfig } from "@sentry/nextjs/config";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
};

export default withSentryConfig(nextConfig, {
  org: "bwl-chem",
  project: "9ja-fantasy",
  // Source maps upload only when SENTRY_AUTH_TOKEN is set (CI / deploy), keeping prod stack traces readable.
  authToken: process.env.SENTRY_AUTH_TOKEN,
  widenClientFileUpload: true,
  // Only print source-map upload logs in CI.
  silent: !process.env.CI,
});
