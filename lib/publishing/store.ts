import { can, type Member } from "@/lib/auth/member";
import { connectionProblem } from "@/lib/connections/store";
import { dbAs } from "@/lib/db/sql";
import { orchestrator } from "@/lib/orchestrator/postgres";
import type { Started } from "@/lib/runs/start";
import { audit } from "@/lib/team/audit";
import { realActions, startKind, type StartKind } from "@/lib/workflow/effects";
import type { Graph } from "@/lib/workflow/graph";
import { StepError } from "@/lib/workflow/node";
import { webhookUrl } from "./triggers";

export type VersionRow = { id: string; version: number; by: string; at: Date; steps: number; current: boolean };
export type Publication = {
  versions: VersionRow[];
  /** What is live, or was when it got paused. */
  current: { version: number; start: StartKind; actions: string[]; nextRun: { at: Date; timezone: string } | null; /** Only for people who may edit. */ webhookUrl: string | null } | null;
  /** The draft differs from the current version. */
  changed: boolean;
};

export async function getPublication(member: Member, id: string): Promise<Publication> {
  const ws = member.workspaceId;
  return dbAs(member, async (tx) => {
    const rows = await tx`select v.id, v.version, v.published_at, coalesce(u.name, 'Former member') as by, jsonb_array_length(v.graph->'nodes') as steps, v.id = w.active_version_id as current
      from workflow_versions v join workflows w on w.workspace_id = v.workspace_id and w.id = v.workflow_id left join users u on u.id = v.published_by
      where v.workspace_id = ${ws} and v.workflow_id = ${id} order by v.version desc limit 100`;
    const versions = rows.map((r) => ({ id: r.id, version: r.version, by: r.by, at: r.published_at, steps: r.steps, current: r.current ?? false }));
    const [live] = await tx`select v.version, v.graph, d.graph <> v.graph as changed from workflows w
      join workflow_versions v on v.workspace_id = w.workspace_id and v.id = w.active_version_id
      join workflow_drafts d on d.workspace_id = w.workspace_id and d.workflow_id = w.id where w.workspace_id = ${ws} and w.id = ${id}`;
    if (!live) return { versions, current: null, changed: false };
    const start = startKind(live.graph as Graph);
    const [schedule] = start === "schedule" ? await tx`select next_run_at as at, timezone from schedules where workspace_id = ${ws} and workflow_id = ${id} and active` : [];
    const url = start === "webhook" && can(member, "workflow.edit") ? await webhookUrl(tx, { ws, workflowId: id }) : null;
    return {
      versions, changed: live.changed,
      current: { version: live.version, start, actions: realActions(live.graph as Graph).map((a) => a.text), nextRun: schedule ? { at: schedule.at, timezone: schedule.timezone } : null, webhookUrl: url },
    };
  });
}

/** Runs the live version now. For automations that are started by hand. */
export async function runNow(member: Member, id: string): Promise<Started> {
  const ws = member.workspaceId;
  const [live] = await dbAs(member, (tx) => tx`select w.name, v.id, v.graph, u.name as person from workflows w
    join workflow_versions v on v.workspace_id = w.workspace_id and v.id = w.active_version_id left join users u on u.id = ${member.userId}
    where w.workspace_id = ${ws} and w.id = ${id} and w.status = 'active'`);
  if (!live) return { error: "This automation is not live." };
  if (startKind(live.graph) !== "manual") return { error: "This automation starts by itself." };
  const problem = await connectionProblem(member, live.graph);
  if (problem) return { error: problem };
  try {
    return await dbAs(member, async (tx) => {
      const runId = await orchestrator.start(tx, {
        workspaceId: ws, workflowId: id, createdBy: member.userId, mode: "live", source: "manual", payload: { startedBy: live.person }, target: { versionId: live.id },
      });
      await audit(tx, member, "run.started", "run", runId, `Started ${live.name}`);
      return { runId };
    });
  } catch (error) {
    if (error instanceof StepError) return { error: error.message };
    throw error;
  }
}
