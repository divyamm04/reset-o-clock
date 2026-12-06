// VS Code can open terminals at "c:\" while Node resolves "C:\". Vitest then loads twice and every
// suite fails, so run it from the canonical path.
// `--db` runs the database tests instead (they need DATABASE_URL, e.g. via --env-file=.env.local).
import { spawnSync } from "node:child_process";
import { realpathSync } from "node:fs";

const cwd = realpathSync.native(process.cwd()).replace(/^[a-z]:/, (d) => d.toUpperCase());
const args = process.argv.slice(2);
const db = args.includes("--db");
const env = { ...process.env, ...(db ? { RUN_DB_TESTS: "1" } : {}) };
const { status } = spawnSync(process.execPath, [`${cwd}/node_modules/vitest/vitest.mjs`, "run", ...args.filter((a) => a !== "--db")], { cwd, stdio: "inherit", env });
process.exit(status ?? 1);
