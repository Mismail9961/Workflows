import { loadEnv } from "../lib/db/env.ts";
import { requireEnv } from "../lib/env.ts";
import { migrate } from "../lib/db/migrate.ts";

loadEnv();
const applied = await migrate(requireEnv("DATABASE_ADMIN_URL"), [
  requireEnv("DATABASE_URL"),
  requireEnv("WORKER_DATABASE_URL"),
]);
console.log(applied.length ? `Applied: ${applied.join(", ")}` : "Database is up to date.");
