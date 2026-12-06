import { defineConfig } from "vitest/config";
import path from "node:path";

// Database tests write to a real database, so they run only through `npm run test:db`.
const db = process.env.RUN_DB_TESTS === "1";

export default defineConfig({
  resolve: { alias: { "@": path.resolve(import.meta.dirname, "src"), "server-only": path.resolve(import.meta.dirname, "tests/server-only.ts") } },
  test: { include: [db ? "tests/db/**/*.test.ts" : "tests/unit/**/*.test.ts"], testTimeout: db ? 30_000 : 5_000 },
});
