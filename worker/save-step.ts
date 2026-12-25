import { notify } from "@/lib/alerts/notify";
import { meter } from "@/lib/budget/budget";
import { endRun, log } from "@/lib/orchestrator/end-run";
import type { Tx } from "@/lib/orchestrator/types";
import { redactText } from "@/lib/security/redact";
import type { GraphNode } from "@/lib/workflow/graph";
import { StepError } from "@/lib/workflow/node";
import { findNode } from "@/lib/workflow/registry";
import { nameOf } from "@/lib/workflow/validate";
import type { Next } from "./engine";
import type { Outcome } from "./execute";
import { lockRun, type Job } from "./run-state";

const TRIES = 3;
export const WORKER_STOPPED = new StepError("The worker stopped during this step, so it may or may not have finished. Check before you retry.", true);

/** Records what a step did. False when the run ended or must stop here. */
export async function saveResult(tx: Tx, job: Job, next: Next, { result, elapsedMs, costMicros }: Outcome): Promise<boolean> {
  const { workspaceId: ws, runId } = job;
  const { node, stepId } = next;
  const run = await lockRun(tx, job);
  const cost = next.mode === "live" ? await meter(tx, ws, runId, elapsedMs, costMicros) : 0;
  if (!run) {
    // Cancelled meanwhile. If the step did finish, say so instead of claiming it was stopped.
    if (!(result instanceof StepError) && result.kind === "done") {
      await tx`update execution_steps set status = 'succeeded', output = ${tx.json(result.output as never)}, port = ${result.port ?? null}, finished_at = clock_timestamp()
        where workspace_id = ${ws} and id = ${stepId} and status = 'cancelled'`;
    }
    return false;
  }
  await tx`update execution_runs set active_ms = active_ms + ${elapsedMs}, cost_micros = cost_micros + ${cost} where workspace_id = ${ws} and id = ${runId}`;
  if (result instanceof StepError) return failStep(tx, job, next.mode, node, { id: stepId, attempt: next.attempt }, result);

  const name = nameOf(node);
  if (result.kind === "done") {
    await tx`update execution_steps set status = 'succeeded', output = ${tx.json(result.output as never)}, port = ${result.port ?? null}, finished_at = clock_timestamp()
      where workspace_id = ${ws} and id = ${stepId}`;
    await log(tx, ws, runId, "info", `${name}: done in ${elapsedMs} ms`, stepId);
  } else if (result.kind === "wait") {
    await tx`update execution_steps set status = 'waiting', resume_at = now() + make_interval(secs => ${result.seconds}) where workspace_id = ${ws} and id = ${stepId}`;
    await log(tx, ws, runId, "info", `${name}: waiting`, stepId);
  } else {
    const [step] = await tx`update execution_steps set status = 'approval_required', resume_at = now() + make_interval(hours => ${result.expiresInHours})
      where workspace_id = ${ws} and id = ${stepId} returning resume_at`;
    const [request] = await tx`insert into approval_requests (workspace_id, run_id, node_id, details, expires_at)
      values (${ws}, ${runId}, ${node.id}, ${tx.json({ message: redactText(result.message) })}, ${step!.resume_at}) returning id`;
    const [workflow] = await tx`select w.name from execution_runs r join workflows w on w.workspace_id = r.workspace_id and w.id = r.workflow_id where r.workspace_id = ${ws} and r.id = ${runId}`;
    await notify(tx, { ws, kind: "approval", subject: request!.id, link: `/approvals/${request!.id}`, title: `${workflow!.name} needs your approval`, body: redactText(result.message) });
    await log(tx, ws, runId, "info", `${name}: waiting for approval`, stepId);
  }
  return true;
}

/**
 * Plans another try, or ends the run. A step that changes something outside is only tried again by itself when
 * the other service said it did nothing. Otherwise a person decides, because it could happen twice.
 */
export async function failStep(tx: Tx, job: Job, mode: "mock" | "live", node: GraphNode, step: { id: string; attempt: number }, error: StepError): Promise<boolean> {
  const { workspaceId: ws, runId } = job;
  const changesThings = mode === "live" && !!findNode(node.type, node.typeVersion)?.sideEffect(node.config);
  const message = redactText(error.message);
  // Three tries in a row; retrying the run by hand allows more.
  const again = step.attempt % TRIES !== 0 && (error.retryable === "safe" || (error.retryable && !changesThings));
  const seconds = 5 * 4 ** ((step.attempt - 1) % TRIES) * (1 + Math.random() / 4);
  await tx`update execution_steps set status = ${again ? "retrying" : "failed"}, error = ${tx.json({ message })}, finished_at = clock_timestamp(),
      resume_at = ${again ? tx`now() + make_interval(secs => ${seconds})` : null}
    where workspace_id = ${ws} and id = ${step.id}`;
  await log(tx, ws, runId, again ? "warn" : "error", `${nameOf(node)}: ${message}${again ? " Trying again soon." : ""}`, step.id);
  if (!again) await endRun(tx, { workspaceId: ws, runId, status: "failed", error: { message, nodeId: node.id } });
  return again;
}
