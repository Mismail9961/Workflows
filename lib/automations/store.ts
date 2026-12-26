import { dbAs } from "@/lib/db/sql";
import type { Member } from "@/lib/auth/member";
import { orchestrator } from "@/lib/orchestrator/postgres";
import { ACTIVE_STATUSES } from "@/lib/orchestrator/types";
import { stopTriggers } from "@/lib/publishing/triggers";
import { audit } from "@/lib/team/audit";
import { emptyGraph } from "@/lib/workflow/edit";
import type { Graph } from "@/lib/workflow/graph";
import type { SaveResult } from "@/lib/workflow/autosave";

export type AutomationStatus = "draft" | "active" | "paused" | "budget_paused";
export type Automation = { id: string; name: string; status: AutomationStatus; updatedAt: Date };
export type Draft = { graph: Graph; revision: number };

export async function listAutomations(member: Member): Promise<Automation[]> {
  const rows = await dbAs(member, (tx) => tx`select id, name, status, updated_at from workflows
    where workspace_id = ${member.workspaceId} and status <> 'archived' order by updated_at desc limit 500`);
  return rows.map((r) => ({ id: r.id, name: r.name, status: r.status, updatedAt: r.updated_at }));
}

/** Null when it does not exist, was deleted or belongs to another workspace. */
export async function getAutomation(member: Member, id: string): Promise<(Automation & { draft: Draft }) | null> {
  const [r] = await dbAs(member, (tx) => tx`
    select w.id, w.name, w.status, w.updated_at, d.graph, d.revision from workflows w
    join workflow_drafts d on d.workspace_id = w.workspace_id and d.workflow_id = w.id
    where w.workspace_id = ${member.workspaceId} and w.id = ${id} and w.status <> 'archived'`);
  return r ? { id: r.id, name: r.name, status: r.status, updatedAt: r.updated_at, draft: { graph: r.graph, revision: r.revision } } : null;
}

export async function createAutomation(member: Member, name: string, graph: Graph = emptyGraph(name)): Promise<string> {
  return dbAs(member, async (tx) => {
    const [row] = await tx`insert into workflows (workspace_id, name, created_by) values (${member.workspaceId}, ${name}, ${member.userId}) returning id`;
    await tx`insert into workflow_drafts (workflow_id, workspace_id, graph, updated_by)
      values (${row!.id}, ${member.workspaceId}, ${tx.json(graph as never)}, ${member.userId})`;
    await audit(tx, member, "workflow.created", "workflow", row!.id, `Created ${name}`);
    return row!.id;
  });
}

/** Saves only when nobody else saved since `revision`. The name lives in the graph and is copied to the list. */
export async function saveDraft(member: Member, id: string, revision: number, graph: Graph): Promise<SaveResult> {
  return dbAs(member, async (tx): Promise<SaveResult> => {
    const [current] = await tx`select d.revision from workflow_drafts d
      join workflows w on w.workspace_id = d.workspace_id and w.id = d.workflow_id
      where d.workspace_id = ${member.workspaceId} and d.workflow_id = ${id} and w.status <> 'archived' for update`;
    if (!current) return { error: "This automation was deleted." };
    if (current.revision !== revision) return { conflict: true };
    await tx`update workflow_drafts set graph = ${tx.json(graph as never)}, revision = ${revision + 1}, updated_by = ${member.userId}, updated_at = now()
      where workspace_id = ${member.workspaceId} and workflow_id = ${id}`;
    await tx`update workflows set name = ${graph.name}, updated_at = now() where workspace_id = ${member.workspaceId} and id = ${id}`;
    return { revision: revision + 1 };
  });
}

/** Takes it out of the list and stops it. Past runs stay. */
export async function archiveAutomation(member: Member, id: string): Promise<boolean> {
  return dbAs(member, async (tx) => {
    const [row] = await tx`update workflows set status = 'archived', updated_at = now()
      where workspace_id = ${member.workspaceId} and id = ${id} and status <> 'archived' returning name`;
    if (!row) return false;
    await stopTriggers(tx, { ws: member.workspaceId, workflowId: id });
    const runs = await tx`select id from execution_runs where workspace_id = ${member.workspaceId} and workflow_id = ${id}
      and status in ${tx([...ACTIVE_STATUSES])}`;
    for (const run of runs) await orchestrator.cancel(tx, member.workspaceId, run.id);
    await audit(tx, member, "workflow.deleted", "workflow", id, `Deleted ${row.name}`);
    return true;
  });
}
