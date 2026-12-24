import type { Tx } from "./types";

type End = { workspaceId: string; runId: string; status: "succeeded" | "failed" | "cancelled" | "timed_out"; error?: { message: string; nodeId?: string } };

/** Ends a run and everything in it that is still open. The caller holds the lock on the run's row. */
export async function endRun(tx: Tx, { workspaceId: ws, runId, status, error }: End) {
  await tx`update execution_runs set status = ${status}, error = ${error ? tx.json(error) : null}, finished_at = now()
    where workspace_id = ${ws} and id = ${runId}`;
  await tx`update execution_steps set status = 'cancelled', finished_at = now(), resume_at = null
    where workspace_id = ${ws} and run_id = ${runId} and status in ('running', 'waiting', 'retrying', 'approval_required')`;
  await tx`update approval_requests set status = 'expired' where workspace_id = ${ws} and run_id = ${runId} and status = 'pending'`;
  await tx`update jobs set status = 'done', locked_by = null where workspace_id = ${ws} and run_id = ${runId}`;
  const text = { succeeded: "Run finished", failed: "Run failed", cancelled: "Run stopped", timed_out: "Run took too long and was stopped" }[status];
  await log(tx, ws, runId, status === "succeeded" ? "info" : status === "cancelled" ? "warn" : "error", text);
}

/** `message` must already be redacted. */
export async function log(tx: Tx, ws: string, runId: string, level: "info" | "warn" | "error", message: string, stepId: string | null = null) {
  // clock_timestamp() because now() is the same for the whole transaction, which would mix up the order.
  await tx`insert into execution_logs (workspace_id, run_id, step_id, level, message, created_at)
    values (${ws}, ${runId}, ${stepId}, ${level}, ${message.slice(0, 2000)}, clock_timestamp())`;
}
