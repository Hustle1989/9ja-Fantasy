import { defineConfig } from "@neon/config/v1";

// Neon services every branch of this project gets. Apply with `neon deploy`.
// Realtime (for the live room leaderboard) is added in the gameweek phase.
export default defineConfig({
  auth: true,
});
