import { loadEnv } from "../lib/db/env.ts";
import { requireEnv } from "../lib/env.ts";
import { seed } from "../lib/db/seed.ts";

loadEnv();
await seed(requireEnv("DATABASE_ADMIN_URL"));
console.log("Seed data is in place.");
