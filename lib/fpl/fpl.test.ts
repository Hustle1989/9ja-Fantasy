import { describe, expect, it } from "vitest";
import { bootstrapSchema, entrySchema, officialPoints, parseTeamId, picksSchema, seasonLabel } from "./schemas";
import { makeVerifyCode, nameHasCode, stripCode } from "./verify-code";

describe("parseTeamId", () => {
  it.each([
    ["1234567", 1234567],
    [" 42 ", 42],
    ["https://fantasy.premierleague.com/entry/1234567/event/15", 1234567],
    ["fantasy.premierleague.com/entry/99/history", 99],
    ["https://fantasy.premierleague.com/entry/7", 7],
  ])("%s → %i", (input, id) => expect(parseTeamId(input)).toBe(id));

  it.each(["", "abc", "0", "-5", "12.5", "https://fantasy.premierleague.com/leagues/314/standings", "99999999999"])(
    "rejects %j",
    (input) => expect(parseTeamId(input)).toBeNull(),
  );
});

describe("verify codes", () => {
  it("look like 9JA-XXXX without confusable characters", () => {
    for (let i = 0; i < 200; i++) expect(makeVerifyCode()).toMatch(/^9JA-[A-HJKMNP-Z2-9]{4}$/);
  });

  it("are found in team names regardless of case, spacing and dashes", () => {
    expect(nameHasCode("Eko Eleven 9JA-4F7K", "9JA-4F7K")).toBe(true);
    expect(nameHasCode("9ja 4f7k", "9JA-4F7K")).toBe(true);
    expect(nameHasCode("Eko Eleven", "9JA-4F7K")).toBe(false);
    expect(nameHasCode("9JA-4F7", "9JA-4F7K")).toBe(false);
  });

  it("can be stripped back out of the name", () => {
    expect(stripCode("Eko Eleven 9JA-4F7K", "9JA-4F7K")).toBe("Eko Eleven");
    expect(stripCode("9ja 4f7k Eko", "9JA-4F7K")).toBe("Eko");
    expect(stripCode("9JA-4F7K", "9JA-4F7K")).toBe("9JA-4F7K");
  });
});

// Trimmed copies of real FPL responses (2026/27 season).
describe("FPL response parsing", () => {
  const bootstrap = {
    events: [
      { id: 1, name: "Gameweek 1", deadline_time: "2026-08-21T17:30:00Z", finished: true, data_checked: true, is_current: false, is_next: false, extra: 1 },
      { id: 16, name: "Gameweek 16", deadline_time: "2026-12-19T11:00:00Z", finished: false, data_checked: false, is_current: false, is_next: true },
    ],
    teams: [{ id: 1, code: 3, name: "Arsenal", short_name: "ARS", strength: 4 }],
    elements: [{ id: 1, team: 1, web_name: "Raya", first_name: "David", second_name: "Raya Martín", element_type: 1, photo: "154561.jpg", now_cost: 59 }],
    total_players: 12_000_000,
  };

  it("keeps the fields we use and works out the season", () => {
    const parsed = bootstrapSchema.parse(bootstrap);
    expect(parsed.events[0]).not.toHaveProperty("extra");
    expect(seasonLabel(parsed.events)).toBe("2026/27");
  });

  it("parses an entry and a picks response", () => {
    expect(entrySchema.parse({ id: 1, name: "Solio Moose", player_first_name: "Chris", player_last_name: "Musson", name_change_blocked: false, leagues: {} }).name).toBe("Solio Moose");
    const picks = picksSchema.parse({
      active_chip: null,
      automatic_subs: [],
      entry_history: { event: 15, points: 64, total_points: 840, event_transfers: 2, event_transfers_cost: 4 },
      picks: [{ element: 1, position: 1, multiplier: 1, is_captain: false, is_vice_captain: false, element_type: 1 }],
    });
    expect(officialPoints(picks)).toBe(60);
  });

  it("fails loudly if FPL drops a field we depend on", () => {
    expect(() => bootstrapSchema.parse({ ...bootstrap, events: [{ id: 1 }] })).toThrow();
  });
});
