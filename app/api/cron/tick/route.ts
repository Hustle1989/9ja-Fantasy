import { timingSafeEqual } from "node:crypto";
import * as Sentry from "@sentry/nextjs";
import { runTick } from "@/lib/jobs/tick";

// Called every 5 minutes by the host's scheduler:
//   curl -fsS -H "Authorization: Bearer $CRON_SECRET" https://<site>/api/cron/tick
// Sentry's cron monitor alerts if the calls stop.

function authorized(request: Request, secret: string) {
  const given = Buffer.from(request.headers.get("authorization") ?? "");
  const expected = Buffer.from(`Bearer ${secret}`);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

async function handle(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || secret.length < 16) {
    return Response.json({ error: "CRON_SECRET is not configured" }, { status: 503 });
  }
  if (!authorized(request, secret)) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const summary = await Sentry.withMonitor(
    "gameweek-tick",
    () =>
      runTick({
        onError: (step, err) => Sentry.captureException(err, { tags: { job: "tick", step } }),
      }),
    {
      schedule: { type: "crontab", value: "*/5 * * * *" },
      checkinMargin: 5,
      maxRuntime: 10,
      timezone: "UTC",
      failureIssueThreshold: 3,
      recoveryThreshold: 1,
    },
  );
  return Response.json(summary, { status: summary.errors.length ? 500 : 200 });
}

export const GET = handle;
export const POST = handle;
