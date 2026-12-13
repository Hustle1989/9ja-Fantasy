// The five rooms and their launch entry fees. The database is the source of truth
// (admins can change fees); this list seeds it and drives marketing copy.
export const ROOM_DEFAULTS = [
  { slug: "rookie", name: "Rookie", entry_fee_kobo: 500_00, sort: 1, tagline: "Start here. Low stakes, real bragging rights." },
  { slug: "amateur", name: "Amateur", entry_fee_kobo: 1_000_00, sort: 2, tagline: "For managers who check their team daily." },
  { slug: "pro", name: "Pro", entry_fee_kobo: 2_500_00, sort: 3, tagline: "Serious managers, serious prize pools." },
  { slug: "elite", name: "Elite", entry_fee_kobo: 5_000_00, sort: 4, tagline: "Where the top FPL minds meet." },
  { slug: "legend", name: "Legend", entry_fee_kobo: 10_000_00, sort: 5, tagline: "The biggest pools. Only for the brave." },
] as const;

export type RoomSlug = (typeof ROOM_DEFAULTS)[number]["slug"];
