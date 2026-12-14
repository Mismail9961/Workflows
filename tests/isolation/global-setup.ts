import postgres from "postgres";
import { requireEnv } from "@/lib/db/env";
import { migrate } from "@/lib/db/migrate";
import { seed } from "@/lib/db/seed";
import { TEST_DATABASE, testUrl } from "./urls";

export default async function setup() {
  const adminUrl = testUrl("DATABASE_ADMIN_URL");
  const server = postgres(requireEnv("DATABASE_ADMIN_URL"), { max: 1, onnotice: () => {} });
  try {
    await server.unsafe(`drop database if exists ${TEST_DATABASE} with (force)`);
    await server.unsafe(`create database ${TEST_DATABASE}`);
  } catch (error) {
    throw new Error("Cannot reach Postgres. Start it with: pnpm db:up", { cause: error });
  } finally {
    await server.end();
  }
  await migrate(adminUrl, [testUrl("DATABASE_URL"), testUrl("WORKER_DATABASE_URL")]);
  await seed(adminUrl);
}
