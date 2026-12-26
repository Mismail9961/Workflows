import { reserve } from "@/lib/budget/budget";
import { estimateRun } from "@/lib/budget/prices";
import { storable } from "@/lib/security/redact";
import { StepError } from "@/lib/workflow/node";
import { endRun, log } from "./end-run";
import { ACTIVE_STATUSES, type Tx, type WorkflowOrchestrator } from "./types";

const MAX_QUEUED = 100;

/** Always lock the run first, then change its steps and job. The worker does the same, so they take turns. */
async function lockRun(tx: Tx, ws: string, runId: string): Promise<string | undefined> {
  const [run] = await tx`select status from execution_runs where workspace_id = ${ws} and id = ${runId} for update`;
  return run?.status;
}
const isActive = (status: string | undefined) => (ACTIVE_STATUSES as readonly string[]).includes(status ?? "");

/** Makes the worker look at the run now. If it is already working on it, it will see the change by itself. */
const wake = (tx: Tx, ws: string, runId: string) =>
  tx`update jobs set status = 'queued', run_at = now() where workspace_id = ${ws} and run_id = ${runId} and status <> 'running'`;

/** Test runs with sample data cost nothing. */
async function reserveFor(tx: Tx, ws: string, runId: string) {
  const [run] = await tx`select r.workflow_id, coalesce(r.draft_graph, v.graph) as graph from execution_runs r
    left join workflow_versions v on v.workspace_id = r.workspace_id and v.id = r.version_id where r.workspace_id = ${ws} and r.id = ${runId} and r.mode = 'live'`;
  if (run) await reserve(tx, ws, run.workflow_id, runId, estimateRun(run.graph));
}

export const orchestrator: WorkflowOrchestrator = {
  async start(tx, { workspaceId: ws, workflowId, createdBy, mode, payload, source, eventId, target }) {
    const [queue] = await tx`select count(*)::int as n from jobs where workspace_id = ${ws} and status in ('queued', 'running') and run_at <= now()`;
    if (queue!.n >= MAX_QUEUED) throw new StepError("Too many runs are waiting to start. Try again in a few minutes.");
    const [event] = eventId ? [{ id: eventId }] : await tx`insert into incoming_events (workspace_id, workflow_id, source, payload)
      values (${ws}, ${workflowId}, ${source === "test" ? "manual" : source}, ${tx.json(storable(payload) as never)}) returning id`;
    const versionId = "versionId" in target ? target.versionId : null;
    const graph = "graph" in target ? tx.json(target.graph as never) : null;
    const [run] = await tx`insert into execution_runs (workspace_id, workflow_id, version_id, draft_graph, event_id, mode, trigger_source, created_by)
      values (${ws}, ${workflowId}, ${versionId}, ${graph}, ${event!.id}, ${mode}, ${source}, ${createdBy}) returning id`;
    await reserveFor(tx, ws, run!.id);
    await tx`insert into jobs (workspace_id, run_id) values (${ws}, ${run!.id})`;
    return run!.id;
  },

  async cancel(tx, ws, runId) {
    if (!isActive(await lockRun(tx, ws, runId))) return false;
    await endRun(tx, { workspaceId: ws, runId, status: "cancelled", error: { message: "Someone cancelled this run." } });
    return true;
  },

  async retry(tx, ws, runId) {
    const status = await lockRun(tx, ws, runId);
    if (status !== "failed" && status !== "timed_out") return false;
    const [old] = await tx`select 1 from execution_runs where workspace_id = ${ws} and id = ${runId} and data_deleted_at is not null`;
    if (old) return false; // finished steps have no results left to continue with
    await reserveFor(tx, ws, runId);
    await tx`update execution_runs set status = 'queued', error = null, finished_at = null, active_ms = 0 where workspace_id = ${ws} and id = ${runId}`;
    await log(tx, ws, runId, "info", "Retry started. Finished steps are not repeated");
    await wake(tx, ws, runId);
    return true;
  },

  async decide(tx, ws, approvalId, { approved, userId, comment }) {
    const [found] = await tx`select run_id from approval_requests where workspace_id = ${ws} and id = ${approvalId}`;
    if (!found || !isActive(await lockRun(tx, ws, found.run_id))) return false;
    const [request] = await tx`update approval_requests set status = ${approved ? "approved" : "rejected"}, decided_by = ${userId}, decided_at = now(),
        details = details || ${tx.json({ comment })}
      where workspace_id = ${ws} and id = ${approvalId} and status = 'pending' and expires_at > now() returning node_id`;
    if (!request) return false;
    await log(tx, ws, found.run_id, "info", approved ? "Approved" : "Not approved");
    if (!approved) {
      await endRun(tx, { workspaceId: ws, runId: found.run_id, status: "cancelled", error: { message: "The request was not approved.", nodeId: request.node_id } });
      return true;
    }
    await tx`update execution_steps set status = 'succeeded', output = ${tx.json({ approved: true })}, resume_at = null, finished_at = now()
      where workspace_id = ${ws} and run_id = ${found.run_id} and node_id = ${request.node_id} and status = 'approval_required'`;
    await tx`update execution_runs set status = 'queued' where workspace_id = ${ws} and id = ${found.run_id} and status <> 'running'`;
    await wake(tx, ws, found.run_id);
    return true;
  },
};
