import type { Member } from "@/lib/auth/member";
import { connectionProblem } from "@/lib/connections/store";
import { dbAs } from "@/lib/db/sql";
import type { Tx } from "@/lib/orchestrator/types";
import { audit } from "@/lib/team/audit";
import { graphSchema, type Graph } from "@/lib/workflow/graph";
import { validateGraph } from "@/lib/workflow/validate";
import { replaceWebhook, setTriggers, stopTriggers } from "./triggers";

export type Published = { version: number } | { error: string };
const GONE = { error: "This automation was deleted." };

/** Locked, so two people publishing at once take turns. */
async function lock(tx: Tx, ws: string, id: string) {
  const [row] = await tx`select name, status, active_version_id from workflows where workspace_id = ${ws} and id = ${id} and status <> 'archived' for update`;
  return row as { name: string; status: string; active_version_id: string | null } | undefined;
}

/** Why this cannot go live, or null. Older versions are checked too, because steps and accounts may have changed since. */
async function problemWith(member: Member, stored: unknown): Promise<string | null> {
  const graph = graphSchema.safeParse(stored);
  if (!graph.success) return "This version is damaged or too old to use.";
  const error = validateGraph(graph.data).find((i) => i.level === "error");
  return error ? `Fix this first: ${error.message}` : connectionProblem(member, graph.data);
}

/** A budget stop stays in place until someone resumes it. */
async function goLive(tx: Tx, ws: string, workflowId: string, status: string, versionId: string, graph: Graph) {
  const stopped = status === "budget_paused";
  await tx`update workflows set active_version_id = ${versionId}, status = ${stopped ? status : "active"}, updated_at = now() where workspace_id = ${ws} and id = ${workflowId}`;
  await setTriggers(tx, { ws, workflowId }, versionId, graph, !stopped);
}

/** Saves the draft as a new version that can never change, and makes it the live one. `revision` is the draft the person saw. */
export async function publish(member: Member, id: string, revision: number): Promise<Published> {
  const ws = member.workspaceId;
  const readDraft = (tx: Tx) => tx`select graph, revision from workflow_drafts where workspace_id = ${ws} and workflow_id = ${id}`;
  const [draft] = await dbAs(member, readDraft);
  if (!draft) return GONE;
  const problem = await problemWith(member, draft.graph);
  if (problem) return { error: problem };
  return dbAs(member, async (tx) => {
    const workflow = await lock(tx, ws, id);
    if (!workflow) return GONE;
    const [now] = await readDraft(tx);
    if (now!.revision !== revision || draft.revision !== revision) return { error: "Someone just changed this automation. Reload it and look at the changes first." };
    const [same] = await tx`select version from workflow_versions where workspace_id = ${ws} and id = ${workflow.active_version_id} and graph = ${tx.json(draft.graph)}`;
    if (same && workflow.status !== "paused") return { error: `Nothing has changed since version ${same.version}, which is live.` };
    const [version] = await tx`insert into workflow_versions (workspace_id, workflow_id, version, schema_version, graph, published_by)
      select ${ws}, ${id}, coalesce(max(version), 0) + 1, ${draft.graph.schemaVersion}, ${tx.json(draft.graph)}, ${member.userId}
      from workflow_versions where workspace_id = ${ws} and workflow_id = ${id} returning id, version`;
    await goLive(tx, ws, id, workflow.status, version!.id, draft.graph);
    await audit(tx, member, "workflow.published", "workflow", id, `Published ${workflow.name}, version ${version!.version}`);
    return { version: version!.version as number };
  });
}

/** Makes an earlier version live again. The versions and the draft stay as they are. */
export async function rollback(member: Member, id: string, versionId: string): Promise<Published> {
  const ws = member.workspaceId;
  const [target] = await dbAs(member, (tx) => tx`select version, graph from workflow_versions where workspace_id = ${ws} and workflow_id = ${id} and id = ${versionId}`);
  if (!target) return { error: "That version does not exist." };
  const problem = await problemWith(member, target.graph);
  if (problem) return { error: problem };
  return dbAs(member, async (tx) => {
    const workflow = await lock(tx, ws, id);
    if (!workflow) return GONE;
    if (workflow.active_version_id === versionId) return { error: "That version is already the current one." };
    await goLive(tx, ws, id, workflow.status, versionId, target.graph);
    await audit(tx, member, "workflow.rolled_back", "workflow", id, `Went back to version ${target.version} of ${workflow.name}`);
    return { version: target.version as number };
  });
}

/** Stops new runs. Runs that already started go on. */
export const pause = (member: Member, id: string): Promise<boolean> => dbAs(member, async (tx) => {
  const workflow = await lock(tx, member.workspaceId, id);
  if (workflow?.status !== "active") return false;
  await tx`update workflows set status = 'paused', updated_at = now() where workspace_id = ${member.workspaceId} and id = ${id}`;
  await stopTriggers(tx, { ws: member.workspaceId, workflowId: id });
  await audit(tx, member, "workflow.paused", "workflow", id, `Paused ${workflow.name}`);
  return true;
});

/** Times that passed while it was paused are not made up for. TODO(step 10): resuming after a budget stop. */
export async function resume(member: Member, id: string): Promise<{ error: string } | null> {
  const ws = member.workspaceId;
  const [live] = await dbAs(member, (tx) => tx`select v.id, v.graph from workflows w
    join workflow_versions v on v.workspace_id = w.workspace_id and v.id = w.active_version_id where w.workspace_id = ${ws} and w.id = ${id}`);
  const problem = live && (await problemWith(member, live.graph));
  if (problem) return { error: problem };
  return dbAs(member, async (tx) => {
    const workflow = await lock(tx, ws, id);
    if (!live || workflow?.status !== "paused" || workflow.active_version_id !== live.id) return { error: "This has already changed. Reload the page to see how it stands." };
    await goLive(tx, ws, id, workflow.status, live.id, live.graph);
    await audit(tx, member, "workflow.resumed", "workflow", id, `Resumed ${workflow.name}`);
    return null;
  });
}

export const newWebhookAddress = (member: Member, id: string): Promise<boolean> => dbAs(member, async (tx) => {
  const workflow = await lock(tx, member.workspaceId, id);
  if (!workflow || !(await replaceWebhook(tx, { ws: member.workspaceId, workflowId: id }))) return false;
  await audit(tx, member, "workflow.webhook_replaced", "workflow", id, `Made a new webhook address for ${workflow.name}`);
  return true;
});
