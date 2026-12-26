import { notify } from "@/lib/alerts/notify";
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
  await tx`update resource_reservations set status = 'settled', released_micros = reserved_micros where workspace_id = ${ws} and run_id = ${runId} and status = 'held'`;
  if (status === "failed" || status === "timed_out") await alertFailure(tx, ws, runId, error?.message);
  const text = { succeeded: "Run finished", failed: "Run failed", cancelled: "Run stopped", timed_out: "Run took too long and was stopped" }[status];
  await log(tx, ws, runId, status === "succeeded" ? "info" : status === "cancelled" ? "warn" : "error", text);
}

/** Tests are left out, because someone is watching those. An automation that keeps failing is mentioned once an hour. */
async function alertFailure(tx: Tx, ws: string, runId: string, message = "Open the run to see what happened.") {
  const [run] = await tx`select w.id, w.name from execution_runs r join workflows w on w.workspace_id = r.workspace_id and w.id = r.workflow_id
    where r.workspace_id = ${ws} and r.id = ${runId} and r.trigger_source <> 'test'`;
  if (run) await notify(tx, { ws, kind: "failed", subject: run.id, link: `/runs/${runId}`, title: `${run.name} failed`, body: message, quietMinutes: 60 });
}

/** `message` must already be redacted. */
export async function log(tx: Tx, ws: string, runId: string, level: "info" | "warn" | "error", message: string, stepId: string | null = null) {
  // clock_timestamp() because now() is the same for the whole transaction, which would mix up the order.
  await tx`insert into execution_logs (workspace_id, run_id, step_id, level, message, created_at)
    values (${ws}, ${runId}, ${stepId}, ${level}, ${message.slice(0, 2000)}, clock_timestamp())`;
}
