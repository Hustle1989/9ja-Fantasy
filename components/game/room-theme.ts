import type { RoomSlug } from "@/lib/rooms";

// Each room's cover climbs from bright pitch green (Rookie) to black and orange (Legend),
// staying inside the logo's three colours.
export const ROOM_THEME: Record<RoomSlug, { cover: string; level: number; glow: string }> = {
  rookie: {
    level: 1,
    cover: "linear-gradient(140deg, #3fcf86 0%, #00a05a 45%, #00814a 100%)",
    glow: "#a7f0c6",
  },
  amateur: {
    level: 2,
    cover: "linear-gradient(140deg, #00a05a 0%, #00814a 40%, #064e2e 100%)",
    glow: "#7fe0ab",
  },
  pro: {
    level: 3,
    cover:
      "radial-gradient(90% 120% at 100% 0%, rgb(244 109 34 / 0.55), transparent 60%), linear-gradient(140deg, #00814a 0%, #0b3a24 70%, #071a10 100%)",
    glow: "#ffb07a",
  },
  elite: {
    level: 4,
    cover:
      "radial-gradient(80% 110% at 0% 100%, rgb(0 129 74 / 0.6), transparent 60%), linear-gradient(140deg, #ff8a3d 0%, #f46d22 40%, #a83f08 100%)",
    glow: "#ffd2b0",
  },
  legend: {
    level: 5,
    cover:
      "radial-gradient(70% 90% at 100% 0%, rgb(244 109 34 / 0.6), transparent 65%), radial-gradient(60% 80% at 0% 100%, rgb(0 129 74 / 0.45), transparent 60%), linear-gradient(160deg, #1a1a1a 0%, #050505 100%)",
    glow: "#f46d22",
  },
};
