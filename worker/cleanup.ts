import type postgres from "postgres";

const HOUR = 60 * 60 * 1000;
let next = 0;

/** Once an hour, deletes what workspaces no longer want to keep. Several workers can do this at once. */
export async function cleanUp(sql: postgres.Sql, now = Date.now()): Promise<void> {
  if (now < next) return;
  next = now + HOUR;
  for (let left = 1; left > 0;) [{ left }] = await sql`select delete_old_run_data() as left` as unknown as [{ left: number }];
}
