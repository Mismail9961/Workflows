import type { Tx } from "@/lib/orchestrator/types";
import type { Data } from "@/lib/workflow/node";
import type { StepStatus } from "@/lib/workflow/plan";

export type Job = { id: string; workspaceId: string; runId: string; token: string };
export type StepRow = { id: string; nodeId: string; attempt: number; status: StepStatus; port: string | null; output: Data | null; due: boolean };
export type RunRow = { status: string; mode: "mock" | "live"; graph: unknown; payload: Data; versionId: string | null; eventId: string; activeMs: number; costMicros: number };
export type Limits = { seconds: number; memoryMb: number; costMicros: number };

/** Locks the run. Null when this worker lost the job, for example because it was too slow to report. */
export async function lockRun(tx: Tx, { id, workspaceId: ws, runId, token }: Job): Promise<RunRow | null> {
  const [r] = await tx`select r.status, r.mode, r.version_id, r.event_id, r.active_ms, r.cost_micros, coalesce(e.payload, '{}') as payload,
      coalesce(r.draft_graph, (select v.graph from workflow_versions v where v.workspace_id = r.workspace_id and v.id = r.version_id)) as graph
    from execution_runs r left join incoming_events e on e.workspace_id = r.workspace_id and e.id = r.event_id
    where r.workspace_id = ${ws} and r.id = ${runId} for update of r`;
  const [job] = await tx`select 1 from jobs where workspace_id = ${ws} and id = ${id} and status = 'running' and locked_by = ${token}`;
  if (!r || !job) return null;
  return {
    status: r.status, mode: r.mode, graph: r.graph, payload: r.payload, versionId: r.version_id, eventId: r.event_id,
    activeMs: r.active_ms, costMicros: Number(r.cost_micros),
  };
}

/** The latest attempt of every step, in the order they finished. */
export async function loadSteps(tx: Tx, { workspaceId: ws, runId }: Job): Promise<StepRow[]> {
  const rows = await tx`select * from (
      select distinct on (node_id) id, node_id, attempt, status, port, output, finished_at, coalesce(resume_at <= now(), false) as due
      from execution_steps where workspace_id = ${ws} and run_id = ${runId} order by node_id, attempt desc
    ) latest order by finished_at nulls last`;
  return rows.map((s) => ({ id: s.id, nodeId: s.node_id, attempt: s.attempt, status: s.status, port: s.port, output: s.output, due: s.due }));
}

export async function loadLimits(tx: Tx, ws: string): Promise<Limits> {
  const [p] = await tx`select max_run_seconds, max_run_memory_mb, max_run_cost_micros from workspace_execution_policies where workspace_id = ${ws}`;
  return { seconds: p?.max_run_seconds ?? 300, memoryMb: p?.max_run_memory_mb ?? 256, costMicros: Number(p?.max_run_cost_micros ?? 1_000_000) };
}

/** Hands the run back until the earliest open wait, retry or approval deadline. */
export async function suspend(tx: Tx, { id, workspaceId: ws, runId }: Job, status: "waiting" | "approval_required") {
  await tx`update execution_runs set status = ${status} where workspace_id = ${ws} and id = ${runId}`;
  await tx`update jobs set status = 'queued', locked_by = null, run_at = coalesce(
      (select min(resume_at) from execution_steps where workspace_id = ${ws} and run_id = ${runId}
        and status in ('waiting', 'retrying', 'approval_required')), now())
    where workspace_id = ${ws} and id = ${id}`;
}
