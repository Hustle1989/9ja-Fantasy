import { defineConfig } from "vitest/config";

export default defineConfig({
  // Resolve the "@/..." imports from tsconfig.json, as Next does.
  resolve: { tsconfigPaths: true },
});
