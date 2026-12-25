import type postgres from "postgres";
import { checkBudgets } from "@/lib/budget/budget";
import { withContext } from "@/lib/db/client";
import { endRun, log } from "@/lib/orchestrator/end-run";
import { ACTIVE_STATUSES, type Tx } from "@/lib/orchestrator/types";
import { graphSchema, type Graph, type GraphNode } from "@/lib/workflow/graph";
import type { Data } from "@/lib/workflow/node";
import { findNode } from "@/lib/workflow/registry";
import { planNext } from "@/lib/workflow/plan";
import { buildData } from "@/lib/workflow/template";
import { nameOf, neighbours, reach } from "@/lib/workflow/validate";
import { execute } from "./execute";
import { loadLimits, loadSteps, lockRun, suspend, type Job, type RunRow, type StepRow } from "./run-state";
import { failStep, saveResult, WORKER_STOPPED } from "./save-step";
import type { Services } from "./services";

export type Next = { node: GraphNode; stepId: string; attempt: number; data: Data; mode: "mock" | "live"; remainingMs: number; usedBytes: number; memoryMb: number };

/**
 * Works on one run until it ends or has to wait. Each step is saved before the next one starts, so another
 * worker can continue from there. Nothing is locked while a step is running.
 */
export async function advance(sql: postgres.Sql, job: Job, services: Services, stopping: () => boolean = () => false) {
  const inRun = <T>(run: (tx: Tx) => Promise<T>) => withContext(sql, { workspaceId: job.workspaceId }, run);
  for (;;) {
    if (stopping()) {
      return inRun((tx) => tx`update jobs set status = 'queued', run_at = now(), locked_by = null
        where workspace_id = ${job.workspaceId} and id = ${job.id} and locked_by = ${job.token}`);
    }
    const next = await inRun((tx) => prepare(tx, job));
    if (next === "again") continue;
    if (!next) return;
    const outcome = await execute(next, services, { workspaceId: job.workspaceId, runId: job.runId, connector: findNode(next.node.type, next.node.typeVersion)?.connector, db: inRun });
    const goOn = await inRun((tx) => saveResult(tx, job, next, outcome));
    if (next.mode === "live") await watchBudget(inRun, job);
    if (!goOn) return;
  }
}

/** On its own, so a problem here cannot undo the finished step. If it fails, the next run is still checked before it starts. */
async function watchBudget(inRun: <T>(run: (tx: Tx) => Promise<T>) => Promise<T>, { workspaceId: ws, runId }: Job) {
  try {
    await inRun(async (tx) => {
      const [run] = await tx`select workflow_id from execution_runs where workspace_id = ${ws} and id = ${runId}`;
      if (run) await checkBudgets(tx, ws, run.workflow_id);
    });
  } catch (error) {
    console.error("Could not check the budget:", error instanceof Error ? error.message : error);
  }
}

/** Decides and records the next move. Null when there is nothing to do for now. */
async function prepare(tx: Tx, job: Job): Promise<Next | "again" | null> {
  const { workspaceId: ws, runId } = job;
  const run = await lockRun(tx, job);
  if (!run) return null;
  const end = async (status: "succeeded" | "failed" | "cancelled" | "timed_out", message?: string, nodeId?: string) => {
    await endRun(tx, { workspaceId: ws, runId, status, error: message ? { message, nodeId } : undefined });
    return null;
  };
  if (!(ACTIVE_STATUSES as readonly string[]).includes(run.status)) {
    await tx`update jobs set status = 'done', locked_by = null where workspace_id = ${ws} and id = ${job.id}`;
    return null;
  }
  const parsed = graphSchema.safeParse(run.graph);
  if (!parsed.success || !parsed.data.nodes.some((n) => n.id === parsed.data.trigger.nodeId)) return end("failed", "This automation has no start, or it is damaged.");
  const graph = parsed.data;
  if (run.status !== "running") {
    await tx`update execution_runs set status = 'running', started_at = coalesce(started_at, now()) where workspace_id = ${ws} and id = ${runId}`;
  }
  const limits = await loadLimits(tx, ws);
  const steps = await loadSteps(tx, job);

  // Steps run one at a time, so one still marked as running belonged to a worker that stopped.
  const orphan = steps.find((s) => s.status === "running");
  if (orphan) return (await failStep(tx, job, run.mode, nodeById(graph, orphan.nodeId)!, orphan, WORKER_STOPPED)) ? "again" : null;
  if (run.activeMs >= limits.seconds * 1000) return end("timed_out", `Runs may work for at most ${limits.seconds} seconds.`);
  if (run.costMicros >= limits.costMicros) return end("failed", "This run reached its cost limit.");
  const unanswered = steps.find((s) => s.status === "approval_required" && s.due);
  if (unanswered) return end("cancelled", "Nobody answered the approval request in time.", unanswered.nodeId);
  for (const step of steps.filter((s) => s.status === "waiting" && s.due)) {
    await tx`update execution_steps set status = 'succeeded', output = '{}', resume_at = null, finished_at = now() where workspace_id = ${ws} and id = ${step.id}`;
    await log(tx, ws, runId, "info", `${nameOf(nodeById(graph, step.nodeId)!)}: done waiting`, step.id);
    Object.assign(step, { status: "succeeded", output: {} });
  }

  const plan = planNext(graph, steps);
  for (const id of plan.skipped) await insertStep(tx, job, run, nodeById(graph, id)!, 1, "skipped");
  const again = steps.find((s) => s.status === "retrying" && s.due);
  const nodeId = again?.nodeId ?? plan.ready[0];
  if (!nodeId) {
    const open = steps.filter((s) => ["waiting", "retrying", "approval_required"].includes(s.status));
    if (open.length) {
      await suspend(tx, job, open.some((s) => s.status === "approval_required") ? "approval_required" : "waiting");
      return null;
    }
    return plan.complete ? end("succeeded") : end("failed", "This automation has a loop, so it cannot finish.");
  }
  if (again) await tx`update execution_steps set status = 'failed', resume_at = null where workspace_id = ${ws} and id = ${again.id}`;
  const node = nodeById(graph, nodeId)!;
  const attempt = (steps.find((s) => s.nodeId === nodeId)?.attempt ?? 0) + 1;
  const stepId = await insertStep(tx, job, run, node, attempt, "running");
  await log(tx, ws, runId, "info", `${nameOf(node)}: started${attempt > 1 ? ` (try ${attempt})` : ""}`, stepId);
  return {
    node, stepId, attempt, mode: run.mode, remainingMs: limits.seconds * 1000 - run.activeMs, memoryMb: limits.memoryMb,
    data: nodeId === graph.trigger.nodeId ? run.payload : inputOf(graph, nodeId, steps),
    usedBytes: steps.reduce((sum, s) => sum + (s.output ? JSON.stringify(s.output).length : 0), 0),
  };
}

const nodeById = (graph: Graph, id: string) => graph.nodes.find((n) => n.id === id);

/** Everything the steps before this one produced. `steps` must be in the order they finished. */
export function inputOf(graph: Graph, nodeId: string, steps: Pick<StepRow, "nodeId" | "status" | "output">[]): Data {
  const before = reach(nodeId, neighbours(graph, "target"));
  return buildData(steps.filter((s) => before.has(s.nodeId) && s.status === "succeeded").map((s) => ({ nodeId: s.nodeId, output: s.output ?? {} })));
}

async function insertStep(tx: Tx, { workspaceId: ws, runId }: Job, run: RunRow, node: GraphNode, attempt: number, status: "running" | "skipped") {
  const key = [ws, run.versionId ?? runId, run.eventId ?? runId, node.id, attempt].join(":");
  const [row] = await tx`insert into execution_steps (workspace_id, run_id, node_id, node_type, attempt, status, idempotency_key, started_at, finished_at)
    values (${ws}, ${runId}, ${node.id}, ${node.type}, ${attempt}, ${status}, ${key}, clock_timestamp(), ${status === "skipped" ? new Date() : null}) returning id`;
  return row!.id as string;
}
