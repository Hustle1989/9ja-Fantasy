import * as Sentry from "@sentry/nextjs";
import { sentryBase } from "@/lib/sentry-options";

Sentry.init({
  ...sentryBase,
  integrations: [
    // Replays only for sessions that hit an error. All text, inputs and media are masked.
    Sentry.replayIntegration({ maskAllText: true, maskAllInputs: true, blockAllMedia: true }),
  ],
  replaysSessionSampleRate: 0,
  replaysOnErrorSampleRate: 1.0,
});

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
