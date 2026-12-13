# 9ja Fantasy

Paid gameweek rooms for Fantasy Premier League (FPL) managers. Users link their real FPL team, top up a wallet,
join one of five rooms (Rookie ₦500 → Legend ₦10,000) and compete on FPL gameweek points. 40% of each room's
entry fees is shared equally by the top 30% of entrants (max 10 winners).

> Real-money collection stays on Paystack **test keys** until a state gaming licence and Paystack approval are in place.

## Stack

| Concern | Choice |
| --- | --- |
| App | Next.js 16 (App Router, Turbopack), React 19, TypeScript |
| UI | Tailwind CSS v4, shadcn/ui (Base UI), Better Auth UI, next-themes (follows device light/dark) |
| Database | Neon Postgres (aws-eu-central-1 / Frankfurt), Drizzle ORM |
| Auth | Neon Auth (Managed Better Auth): email + password with verification code, Google |
| Monitoring | Sentry (`bwl-chem/9ja-fantasy`): errors, tracing, logs, error-only session replay |
| Payments | Paystack (test mode): wallet top-ups, webhook + API verification |
| FPL data | Unofficial FPL API behind `lib/fpl/`, cached in Postgres |
| Later phases | Withdrawals (Paystack Transfers), admin panel, Neon Realtime, Resend, Termii, ImageKit, Cloudways Velocity |

## Getting started

Prerequisites: Node 22+, the [Neon CLI](https://neon.com/docs/cli/install) signed in (`neon login`).

```bash
npm install
neon checkout dev          # pins the dev branch and writes Neon vars to .env.local
# add NEON_AUTH_COOKIE_SECRET and the Sentry DSN to .env.local (see .env.example)
npm run db:migrate         # apply migrations to the current Neon branch
npm run db:seed            # create the five rooms
npm run tick               # sync FPL gameweeks and open the next gameweek's rooms
npm run dev
```

Open http://localhost:3000.

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` / `build` / `start` | Next.js |
| `npm test` | Unit tests (Vitest) |
| `npm run typecheck` | TypeScript only |
| `npm run db:generate` | Create a SQL migration from changes to `db/schema.ts` |
| `npm run db:migrate` | Apply migrations to the branch in `.env.local` |
| `npm run db:seed` | Insert reference data (rooms); safe to re-run |
| `npm run tick` | Run the gameweek engine once (see below); safe to re-run |

## Neon branches

| Branch | Use |
| --- | --- |
| `main` | Production |
| `dev` | Local development (`neon checkout dev`) |

Every branch has its own database **and** its own users (Neon Auth branches with the data).
Apply `neon.ts` changes with `neon deploy`. Email verification (6-digit code) is required on both branches.

## The gameweek engine

`lib/jobs/tick.ts` moves every room through its gameweek. In production a scheduler calls it every 5 minutes:

```bash
curl -fsS -H "Authorization: Bearer $CRON_SECRET" https://<site>/api/cron/tick
```

Each tick: closes rooms whose FPL deadline has passed (cancelling and refunding any with fewer than 3 entrants),
syncs gameweeks from FPL (every 10 min), opens the next gameweek in every active room, fetches each entered team's
picks, updates live scores (estimates), and, once FPL marks the gameweek `data_checked`, fetches official points and
pays prizes. Every step is idempotent: money moves only through ledger rows with unique references, under row locks.
Sentry's cron monitor `gameweek-tick` alerts if ticks stop. Locally, run `npm run tick` instead.

Joining a room never depends on the tick: entries are refused after the deadline even if the room hasn't been locked yet.

## Payments (Paystack test mode)

1. Create a Paystack account and copy the **test** secret key (`sk_test_…`) into `PAYSTACK_SECRET_KEY`.
   Live keys are refused unless `PAYSTACK_ALLOW_LIVE=true`.
2. Set the webhook URL in the Paystack dashboard to `https://<site>/api/webhooks/paystack`.
   (Localhost can't receive webhooks; the redirect back to `/wallet/callback` confirms payments on its own.)

A payment is credited only after `GET /transaction/verify` confirms it succeeded for exactly the amount we asked
for, in NGN. The webhook's `x-paystack-signature` (HMAC-SHA512 of the raw body) is checked first.

## Project layout

```
app/                 routes: landing, /rooms, /rooms/[slug], /rooms/[slug]/gw/[event], /onboarding/fpl,
                     /wallet, /dashboard, /terms, /privacy, /responsible-play, /api/cron/tick, /api/webhooks/paystack
components/          UI (components/ui = shadcn, components/auth = Better Auth UI)
db/                  Drizzle schema, client, seed
drizzle/             generated SQL migrations (commit these)
lib/                 fpl/ (FPL API), jobs/tick.ts (gameweek engine), contests, wallet (ledger), payments,
                     paystack, payout (prize maths), money, format, auth, env
scripts/             tick.ts (run the engine locally)
proxy.ts             redirects signed-out users away from private pages
neon.ts              Neon services for every branch
```

## Conventions

- **Money is integer kobo** everywhere (`lib/money.ts`); convert only for display.
- **Every server read/write checks the session** with `getUser()` (`lib/auth/server.ts`); the proxy redirect is UX only.
- Secrets are read lazily via `getEnv()` so `next build` works without them (CI builds with no secrets).
- Sentry collects no request bodies, SQL values, cookies or IPs; only the user id is attached.

## Before production

- Google sign-in uses Neon's shared development credentials. Add your own Google OAuth app:
  `neon neon-auth oauth-provider update` (redirect URI `{NEON_AUTH_BASE_URL}/callback/google`).
- Configure custom SMTP (Resend) for auth emails; the shared Neon sender is for development only.
- Add the production domain as a trusted domain: `neon neon-auth domain add https://your-domain`.
- Set `SENTRY_AUTH_TOKEN` in CI/deploy so production stack traces are readable.
- Set `CRON_SECRET` and schedule `/api/cron/tick` every 5 minutes on the host.
- Apply migrations to `main` (`neon checkout main && npm run db:migrate && npm run db:seed`), then switch back to `dev`.
- Have a lawyer finalise /terms and /privacy; add deposit limits and self-exclusion before real money.

## Disclaimer

9ja Fantasy is independent and not affiliated with the Premier League or Fantasy Premier League.
