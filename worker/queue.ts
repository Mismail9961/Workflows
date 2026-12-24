import { randomUUID } from "node:crypto";
import type postgres from "postgres";
import { withContext } from "@/lib/db/client";
import { advance } from "./engine";
import type { Job } from "./run-state";
import type { Services } from "./services";

const REPORT_EVERY_MS = 15_000; // claim_job() gives a job away after a minute of silence

export async function claim(sql: postgres.Sql): Promise<Job | null> {
  const token = randomUUID();
  const [job] = await sql`select * from claim_job(${token})`;
  return job ? { id: job.id, workspaceId: job.workspace_id, runId: job.run_id, token } : null;
}

/** Works on a claimed job, telling the queue every few seconds that it is still alive. */
export async function work(sql: postgres.Sql, job: Job, services: Services, stopping?: () => boolean) {
  const report = setInterval(() => {
    withContext(sql, { workspaceId: job.workspaceId }, (tx) => tx`update jobs set locked_at = now()
      where workspace_id = ${job.workspaceId} and id = ${job.id} and locked_by = ${job.token} and status = 'running'`)
      .catch((error: unknown) => console.error("Could not report progress:", error instanceof Error ? error.message : error));
  }, REPORT_EVERY_MS);
  try {
    await advance(sql, job, services, stopping);
  } finally {
    clearInterval(report);
  }
}
