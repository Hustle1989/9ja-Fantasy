// Shapes of the unofficial Fantasy Premier League API responses we rely on.
// Only the fields we use are declared; zod drops the rest. If FPL changes a field we
// depend on, parsing fails loudly instead of storing bad data.
import { z } from "zod";

const int = z.number().int();

export const eventSchema = z.object({
  id: int,
  name: z.string(),
  deadline_time: z.string(),
  finished: z.boolean(),
  data_checked: z.boolean(),
  is_current: z.boolean(),
  is_next: z.boolean(),
});

export const clubSchema = z.object({
  id: int,
  code: int,
  name: z.string(),
  short_name: z.string(),
});

export const playerSchema = z.object({
  id: int,
  team: int,
  web_name: z.string(),
  first_name: z.string(),
  second_name: z.string(),
  element_type: int,
  photo: z.string().nullable(),
});

export const bootstrapSchema = z.object({
  events: z.array(eventSchema).min(1),
  teams: z.array(clubSchema),
  elements: z.array(playerSchema),
});

export const entrySchema = z.object({
  id: int,
  name: z.string(),
  player_first_name: z.string(),
  player_last_name: z.string(),
  name_change_blocked: z.boolean().optional(),
});

export const picksSchema = z.object({
  active_chip: z.string().nullable(),
  entry_history: z.object({
    event: int,
    points: int,
    event_transfers_cost: int,
  }),
  picks: z.array(
    z.object({
      element: int,
      position: int,
      multiplier: int,
      is_captain: z.boolean(),
    }),
  ),
});

export const liveSchema = z.object({
  elements: z.array(
    z.object({
      id: int,
      stats: z.object({ minutes: int, total_points: int }),
    }),
  ),
});

// ---------- Extra fields the read-only screens show (gameweek state, player stats, a manager's team) ----------
// Kept apart from the schemas above so the sync jobs only depend on what they store.

export const bootstrapViewSchema = z.object({
  events: z
    .array(
      eventSchema.extend({
        average_entry_score: int,
        highest_score: int.nullable(),
      }),
    )
    .min(1),
  teams: z.array(clubSchema),
  elements: z.array(
    playerSchema.extend({
      now_cost: int,
      total_points: int,
      selected_by_percent: z.string(),
      status: z.string(),
    }),
  ),
  total_players: int,
});

export const fixturesSchema = z.array(
  z.object({
    id: int,
    event: int.nullable(),
    kickoff_time: z.string().nullable(),
    started: z.boolean().nullable(),
    finished: z.boolean(),
    finished_provisional: z.boolean(),
  }),
);

export const entryViewSchema = entrySchema.extend({
  /** The team's first gameweek. Later than the current one for a team made after its deadline. */
  started_event: int.nullish(),
  summary_overall_points: int.nullable(),
  summary_overall_rank: int.nullable(),
  last_deadline_value: int.nullable(),
  last_deadline_bank: int.nullable(),
});

export const picksViewSchema = picksSchema.extend({
  entry_history: picksSchema.shape.entry_history.extend({
    value: int,
    bank: int,
    overall_rank: int.nullable(),
  }),
  picks: z.array(picksSchema.shape.picks.element.extend({ is_vice_captain: z.boolean() })),
});

export type FplBootstrapView = z.infer<typeof bootstrapViewSchema>;
export type FplEntryView = z.infer<typeof entryViewSchema>;
export type FplPicksView = z.infer<typeof picksViewSchema>;

export type FplEvent = z.infer<typeof eventSchema>;
export type FplBootstrap = z.infer<typeof bootstrapSchema>;
export type FplEntry = z.infer<typeof entrySchema>;
export type FplPicks = z.infer<typeof picksSchema>;
export type FplLive = z.infer<typeof liveSchema>;

/** "2026/27" for a season whose first deadline falls in 2026. */
export function seasonLabel(events: FplEvent[]): string {
  const first = events.reduce((a, b) => (a.id < b.id ? a : b));
  const year = new Date(first.deadline_time).getUTCFullYear();
  return `${year}/${String((year + 1) % 100).padStart(2, "0")}`;
}

/** Official gameweek score: FPL points minus transfer hits. */
export function officialPoints(picks: FplPicks): number {
  return picks.entry_history.points - picks.entry_history.event_transfers_cost;
}

/**
 * Accepts a bare team id ("1234567") or any FPL URL containing it
 * ("https://fantasy.premierleague.com/entry/1234567/event/15").
 */
export function parseTeamId(input: string): number | null {
  const text = input.trim();
  const fromUrl = text.match(/\/entry\/(\d{1,10})(?:\/|$)/);
  const digits = fromUrl ? fromUrl[1] : /^\d{1,10}$/.test(text) ? text : null;
  if (!digits) return null;
  const id = Number(digits);
  return Number.isSafeInteger(id) && id > 0 && id < 2_147_483_647 ? id : null;
}
