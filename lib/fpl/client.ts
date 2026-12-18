// The only module that talks to fantasy.premierleague.com. The endpoints are
// unofficial: keep every call here so a change on FPL's side is a one-file fix.
import { z } from "zod";
import { bootstrapSchema, entrySchema, liveSchema, picksSchema } from "./schemas";

// FPL_API_BASE points at a stand-in server, e.g. to test what happens when FPL is down.
const BASE = process.env.FPL_API_BASE ?? "https://fantasy.premierleague.com/api";

/** Background jobs can afford to wait; a page render should give up quickly and show fallback data. */
export type FplRequestOptions = { timeoutMs?: number; retries?: number };
const JOB_DEFAULTS = { timeoutMs: 15_000, retries: 2 } satisfies FplRequestOptions;

export class FplNotFoundError extends Error {
  constructor(path: string) {
    super(`FPL has no data at ${path}`);
    this.name = "FplNotFoundError";
  }
}

export class FplUnavailableError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = "FplUnavailableError";
  }
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function getJson<T>(path: string, schema: z.ZodType<T>, options: FplRequestOptions = {}): Promise<T> {
  const { timeoutMs, retries } = { ...JOB_DEFAULTS, ...options };
  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    if (attempt > 0) await sleep(500 * 2 ** attempt);
    try {
      const res = await fetch(`${BASE}${path}`, {
        headers: { accept: "application/json", "user-agent": "Mozilla/5.0 (compatible; 9jaFantasy/1.0)" },
        signal: AbortSignal.timeout(timeoutMs),
        cache: "no-store",
      });
      if (res.status === 404) throw new FplNotFoundError(path);
      // FPL answers 503 while "the game is being updated", and 429 when throttling.
      if (res.status === 429 || res.status >= 500) {
        lastError = new FplUnavailableError(`FPL returned ${res.status} for ${path}`, res.status);
        continue;
      }
      if (!res.ok) throw new FplUnavailableError(`FPL returned ${res.status} for ${path}`, res.status);
      return schema.parse(await res.json());
    } catch (err) {
      if (err instanceof FplNotFoundError || err instanceof z.ZodError) throw err;
      lastError = err;
    }
  }
  throw lastError instanceof FplUnavailableError
    ? lastError
    : new FplUnavailableError(`FPL request failed for ${path}: ${String(lastError)}`);
}

export const fpl = {
  bootstrap: () => getJson("/bootstrap-static/", bootstrapSchema),
  entry: (teamId: number) => getJson(`/entry/${teamId}/`, entrySchema),
  picks: (teamId: number, event: number) => getJson(`/entry/${teamId}/event/${event}/picks/`, picksSchema),
  live: (event: number) => getJson(`/event/${event}/live/`, liveSchema),
};

/** Runs `fn` over `items` with at most `limit` calls in flight, to stay polite to FPL. */
export async function mapLimit<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const i = next++;
      results[i] = await fn(items[i]);
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}
