import type { DiffLine } from "@/components/platform/diff-viewer";
import { AiError, type AiProvider } from "@/lib/ai/types";
import { checkAllowance, recordUsage } from "@/lib/ai/usage";
import type { Member } from "@/lib/auth/member";
import { saveDraft } from "@/lib/automations/store";
import { dbAs } from "@/lib/db/sql";
import { redactText } from "@/lib/security/redact";
import { audit } from "@/lib/team/audit";
import { changeNode } from "@/lib/workflow/edit";
import type { Graph } from "@/lib/workflow/graph";
import type { Data } from "@/lib/workflow/node";
import { findNode } from "@/lib/workflow/registry";
import { buildData } from "@/lib/workflow/template";
import { nameOf, neighbours, reach } from "@/lib/workflow/validate";
import { askForFix, isSame } from "./ask";
import { settingLines } from "./diff";

export type FixView = {
  /** none: nothing suggested yet. ready: can be applied. advice: only a person can solve it. outdated: the step was changed after this run. */
  state: "none" | "ready" | "advice" | "outdated" | "applied";
  workflowId: string; step: string; id?: string; explanation?: string; lines: DiffLine[];
};
type Problem = { error: string } | null;
type Failure = { workflowId: string; nodeId: string; error: string; graph: Graph; draft: Graph; revision: number; received: Data; /** The draft still has the step as it failed. */ unchanged: boolean };

/** Null when the run did not fail in a step, or its automation was deleted. */
async function load(member: Member, runId: string): Promise<Failure | null> {
  const ws = member.workspaceId;
  return dbAs(member, async (tx) => {
    const [r] = await tx`select r.workflow_id, r.error, coalesce(r.draft_graph, v.graph) as graph, d.graph as draft, d.revision, coalesce(e.payload, '{}') as payload from execution_runs r
      join workflows w on w.workspace_id = r.workspace_id and w.id = r.workflow_id and w.status <> 'archived'
      join workflow_drafts d on d.workspace_id = w.workspace_id and d.workflow_id = w.id
      left join workflow_versions v on v.workspace_id = r.workspace_id and v.id = r.version_id
      left join incoming_events e on e.workspace_id = r.workspace_id and e.id = r.event_id
      where r.workspace_id = ${ws} and r.id = ${runId} and r.status = 'failed' and r.data_deleted_at is null`;
    const graph = r?.graph as Graph | undefined;
    const node = graph?.nodes.find((n) => n.id === r!.error?.nodeId);
    if (!r || !graph || !node || !findNode(node.type, node.typeVersion)) return null;
    const earlier = [...reach(node.id, neighbours(graph, "target"))].filter((id) => id !== node.id);
    const steps = earlier.length ? await tx`select node_id, output from execution_steps where workspace_id = ${ws} and run_id = ${runId} and status = 'succeeded' and node_id in ${tx(earlier)} order by finished_at` : [];
    const now = (r.draft as Graph).nodes.find((n) => n.id === node.id);
    return {
      workflowId: r.workflow_id, nodeId: node.id, error: redactText(r.error.message), graph, draft: r.draft, revision: r.revision,
      received: node.id === graph.trigger.nodeId ? r.payload : buildData(steps.map((s) => ({ nodeId: s.node_id, output: s.output ?? {} }))),
      unchanged: !!now && now.type === node.type && isSame(now.config, node.config),
    };
  });
}

const latest = (member: Member, runId: string) => dbAs(member, async (tx) =>
  (await tx`select id, explanation, config, status from fix_suggestions where workspace_id = ${member.workspaceId} and run_id = ${runId} order by created_at desc limit 1`)[0]);

export async function getFix(member: Member, runId: string): Promise<FixView | null> {
  const failure = await load(member, runId);
  if (!failure) return null;
  const node = failure.graph.nodes.find((n) => n.id === failure.nodeId)!;
  const view = { workflowId: failure.workflowId, step: nameOf(node), lines: [] };
  const fix = await latest(member, runId);
  if (fix?.status === "applied") return { ...view, state: "applied" };
  if (!failure.unchanged) return { ...view, state: "outdated" };
  if (fix?.status !== "proposed") return { ...view, state: "none" };
  const { id, explanation, config } = fix as unknown as { id: string; explanation: string; config: Data | null };
  if (!config) return { ...view, state: "advice", id, explanation };
  return { ...view, state: "ready", id, explanation, lines: settingLines(findNode(node.type, node.typeVersion)!, node.config, config) };
}

const OUTDATED = { error: "This step was changed after the run. Test it again to see if it works now." };

/** Asks the AI. Changes nothing except that the suggestion is stored. */
export async function suggestFix(member: Member, runId: string, provider?: AiProvider): Promise<Problem> {
  const ws = member.workspaceId;
  const failure = await load(member, runId);
  if (!failure) return { error: "There is nothing to fix here any more." };
  if (!failure.unchanged) return OUTDATED;
  if ((await latest(member, runId))?.status === "proposed") return null;
  try {
    await dbAs(member, (tx) => checkAllowance(tx, ws));
    const onUsage = (u: Parameters<typeof recordUsage>[2]) => dbAs(member, (tx) => recordUsage(tx, ws, u, {}));
    const fix = await askForFix(failure.graph, failure.nodeId, failure.error, failure.received, { onUsage, provider });
    await dbAs(member, (tx) => tx`insert into fix_suggestions (workspace_id, run_id, node_id, explanation, config, created_by)
      values (${ws}, ${runId}, ${failure.nodeId}, ${redactText(fix.explanation)}, ${fix.config ? tx.json(fix.config as never) : null}, ${member.userId})`);
    return null;
  } catch (error) {
    if (error instanceof AiError) return { error: error.message };
    throw error;
  }
}

/** Puts the approved change in the draft. The live version stays as it is until someone publishes. */
export async function applyFix(member: Member, runId: string, fixId: string): Promise<Problem> {
  const [failure, fix] = [await load(member, runId), await latest(member, runId)];
  if (!failure || fix?.id !== fixId || fix.status !== "proposed" || !fix.config) return { error: "This suggestion has already changed. Reload the page." };
  if (!failure.unchanged) return OUTDATED;
  const saved = await saveDraft(member, failure.workflowId, failure.revision, changeNode(failure.draft, failure.nodeId, { config: fix.config }));
  if ("error" in saved) return saved;
  if ("conflict" in saved) return { error: "Someone just changed this automation. Reload the page and look again." };
  await dbAs(member, async (tx) => {
    await tx`update fix_suggestions set status = 'applied' where workspace_id = ${member.workspaceId} and id = ${fixId}`;
    await audit(tx, member, "fix.applied", "workflow", failure.workflowId, "Applied a suggested fix to the draft");
  });
  return null;
}

export const dismissFix = (member: Member, fixId: string) => dbAs(member, (tx) =>
  tx`update fix_suggestions set status = 'dismissed' where workspace_id = ${member.workspaceId} and id = ${fixId} and status = 'proposed'`);
