import type { Status } from "@/components/ui/badge";
import type { Member } from "@/lib/auth/member";
import { dbAs } from "@/lib/db/sql";
import { duration, money, timeAgo } from "@/lib/format";
import { orchestrator } from "@/lib/orchestrator/postgres";
import type { RunMode } from "@/lib/orchestrator/types";
import { preview } from "@/lib/security/redact";
import { audit } from "@/lib/team/audit";
import type { Graph } from "@/lib/workflow/graph";
import type { Data } from "@/lib/workflow/node";
import type { StepStatus } from "@/lib/workflow/plan";
import { findNode } from "@/lib/workflow/registry";
import { buildData } from "@/lib/workflow/template";
import { nameOf, neighbours, reach } from "@/lib/workflow/validate";
import { canRetry, isActive, showRun, showStep } from "./status";

// Everything returned here is ready to show: plain text, and redacted.
export type RunRow = { id: string; name: string; mode: RunMode; status: string; label: string; badge: Status; when: string; duration: string };
export type StepView = {
  nodeId: string; name: string; kind: string; status: StepStatus; label: string; badge: Status;
  duration: string; attempt: number; error?: string; input: string; output: string;
};
export type RunView = RunRow & {
  workflowId: string; error?: string; cost: string; startedBy: string; active: boolean; retryable: boolean;
  steps: StepView[]; logs: string[]; approvalId?: string; /** Due for a while, but no worker took it. */ delayed: boolean; /** Too old: what went through it is gone. */ dataDeleted: boolean; /** What retrying would do for real, if anything. */ retryEffect?: string;
};

const COLUMNS = (tx: Parameters<Parameters<typeof dbAs>[1]>[0]) => tx`r.id, w.name, r.workflow_id, r.mode, r.status, r.created_at, r.started_at, r.finished_at`;

function toRow(r: Record<string, never> | Record<string, unknown>): RunRow {
  const [started, finished] = [r.started_at as Date | null, r.finished_at as Date | null];
  const { label, status: badge } = showRun(r.status as string);
  return {
    id: r.id as string, name: r.name as string, mode: r.mode as RunMode, status: r.status as string, label, badge,
    when: timeAgo(r.created_at as Date), duration: started && finished ? duration(finished.getTime() - started.getTime()) : "",
  };
}

export async function listRuns(member: Member, { workflowId, limit = 100 }: { workflowId?: string; limit?: number } = {}): Promise<RunRow[]> {
  const rows = await dbAs(member, (tx) => tx`select ${COLUMNS(tx)} from execution_runs r
    join workflows w on w.workspace_id = r.workspace_id and w.id = r.workflow_id
    where r.workspace_id = ${member.workspaceId} ${workflowId ? tx`and r.workflow_id = ${workflowId}` : tx``}
    order by r.created_at desc limit ${limit}`);
  return rows.map(toRow);
}

export type RunCounts = { running: number; approvals: number; failed: number; done: number };

/** Finished runs count for the last 24 hours. */
export async function countRuns(member: Member): Promise<RunCounts> {
  const [r] = await dbAs(member, (tx) => tx`select
      count(*) filter (where status in ('queued', 'validating', 'running', 'waiting'))::int as running,
      count(*) filter (where status = 'approval_required')::int as approvals,
      count(*) filter (where status in ('failed', 'timed_out') and finished_at > now() - interval '1 day')::int as failed,
      count(*) filter (where status = 'succeeded' and finished_at > now() - interval '1 day')::int as done
    from execution_runs where workspace_id = ${member.workspaceId}`);
  return { running: r!.running, approvals: r!.approvals, failed: r!.failed, done: r!.done };
}

export async function getRun(member: Member, id: string): Promise<RunView | null> {
  return dbAs(member, async (tx) => {
    const ws = member.workspaceId;
    const [run] = await tx`select ${COLUMNS(tx)}, r.error, r.data_deleted_at, r.cost_micros, case r.trigger_source when 'webhook' then 'a webhook' when 'schedule' then 'its schedule' else coalesce(u.name, 'a former member') end as started_by, coalesce(e.payload, '{}') as payload,
        coalesce(r.draft_graph, v.graph) as graph
      from execution_runs r join workflows w on w.workspace_id = r.workspace_id and w.id = r.workflow_id
      left join workflow_versions v on v.workspace_id = r.workspace_id and v.id = r.version_id
      left join incoming_events e on e.workspace_id = r.workspace_id and e.id = r.event_id
      left join users u on u.id = r.created_by
      where r.workspace_id = ${ws} and r.id = ${id}`;
    if (!run) return null;
    const steps = await tx`select * from (select distinct on (node_id) node_id, attempt, status, output, error, started_at, finished_at
        from execution_steps where workspace_id = ${ws} and run_id = ${id} order by node_id, attempt desc) s order by finished_at nulls last`;
    const logs = await tx`select message, level, created_at from execution_logs where workspace_id = ${ws} and run_id = ${id} order by created_at limit 1000`;
    const [approval] = await tx`select id from approval_requests where workspace_id = ${ws} and run_id = ${id} and status = 'pending' limit 1`;
    const [late] = await tx`select 1 from jobs where workspace_id = ${ws} and run_id = ${id} and status = 'queued' and run_at < now() - interval '10 seconds'`;
    const graph = run.graph as Graph;
    const failed = graph.nodes.find((n) => n.id === run.error?.nodeId);
    return {
      ...toRow(run), workflowId: run.workflow_id, error: run.error?.message, startedBy: run.started_by,
      cost: money(Number(run.cost_micros)), active: isActive(run.status), retryable: canRetry(run.status) && !run.data_deleted_at, dataDeleted: !!run.data_deleted_at,
      steps: showSteps(graph, steps as unknown as StoredStep[], run.payload).map((s) => (run.data_deleted_at ? { ...s, input: "", output: "" } : s)), approvalId: approval?.id, delayed: !!late,
      logs: logs.map((l) => `${(l.created_at as Date).toISOString().slice(11, 23)}  ${(l.level as string).padEnd(5)}  ${l.message}`),
      retryEffect: (run.mode === "live" && failed && findNode(failed.type, failed.typeVersion)?.sideEffect(failed.config)) || undefined,
    };
  });
}

type StoredStep = { node_id: string; attempt: number; status: StepStatus; output: Data | null; error: { message: string } | null; started_at: Date | null; finished_at: Date | null };

/** Steps in the order they started, then the ones that have not. Unconnected steps are left out. */
function showSteps(graph: Graph, stored: StoredStep[], payload: Data): StepView[] {
  const [after, before] = [neighbours(graph, "source"), neighbours(graph, "target")];
  const included = reach(graph.trigger.nodeId, after).add(graph.trigger.nodeId);
  const startOf = (id: string) => stored.find((s) => s.node_id === id)?.started_at?.getTime() ?? Infinity;
  return graph.nodes.filter((n) => included.has(n.id)).sort((a, b) => (startOf(a.id) === startOf(b.id) ? a.position.x - b.position.x : startOf(a.id) - startOf(b.id))).map((node) => {
    const step = stored.find((s) => s.node_id === node.id);
    const status = step?.status ?? "pending";
    const earlier = reach(node.id, before);
    const ran = step && status !== "skipped";
    const input = node.id === graph.trigger.nodeId ? payload
      : buildData(stored.filter((s) => earlier.has(s.node_id) && s.status === "succeeded").map((s) => ({ nodeId: s.node_id, output: s.output ?? {} })));
    const { label, status: badge } = showStep(status);
    return {
      nodeId: node.id, name: nameOf(node), kind: findNode(node.type, node.typeVersion)?.name ?? "Unknown step", status, label, badge, attempt: step?.attempt ?? 0,
      duration: ran && step.started_at && step.finished_at ? duration(step.finished_at.getTime() - step.started_at.getTime()) : "",
      error: step?.error?.message, input: ran ? preview(input) : "", output: step?.output ? preview(step.output) : "",
    };
  });
}

export const cancelRun = (member: Member, id: string): Promise<boolean> => dbAs(member, async (tx) => {
  const done = await orchestrator.cancel(tx, member.workspaceId, id);
  if (done) await audit(tx, member, "run.cancelled", "run", id, "Cancelled a run");
  return done;
});

export const retryRun = (member: Member, id: string): Promise<boolean> => dbAs(member, async (tx) => {
  const done = await orchestrator.retry(tx, member.workspaceId, id);
  if (done) await audit(tx, member, "run.retried", "run", id, "Retried a run");
  return done;
});
