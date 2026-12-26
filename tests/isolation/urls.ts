import { loadEnv } from "@/lib/db/env";
import { requireEnv } from "@/lib/env";

export const TEST_DATABASE = "automation_test";

/** The configured connection, pointed at the throwaway test database. */
export function testUrl(name: "DATABASE_ADMIN_URL" | "DATABASE_URL" | "WORKER_DATABASE_URL") {
  loadEnv();
  const url = new URL(requireEnv(name));
  url.pathname = `/${TEST_DATABASE}`;
  return url.toString();
}
