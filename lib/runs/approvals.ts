import type { Member } from "@/lib/auth/member";
import { dbAs } from "@/lib/db/sql";
import { timeAgo } from "@/lib/format";
import { orchestrator } from "@/lib/orchestrator/postgres";
import { audit } from "@/lib/team/audit";
import type { Graph } from "@/lib/workflow/graph";
import { findNode } from "@/lib/workflow/registry";
import { nameOf, neighbours, reach } from "@/lib/workflow/validate";
import { getRun } from "./store";

export type ApprovalRow = { id: string; question: string; automation: string; when: string };
export type ApprovalView = ApprovalRow & { runId: string; pending: boolean; outcome: string; willDo: string[]; data: string };

export async function listApprovals(member: Member): Promise<ApprovalRow[]> {
  const rows = await dbAs(member, (tx) => tx`select a.id, a.details->>'message' as question, w.name, a.requested_at from approval_requests a
    join execution_runs r on r.workspace_id = a.workspace_id and r.id = a.run_id
    join workflows w on w.workspace_id = r.workspace_id and w.id = r.workflow_id
    where a.workspace_id = ${member.workspaceId} and a.status = 'pending' and a.expires_at > now() order by a.requested_at limit 100`);
  return rows.map((r) => ({ id: r.id, question: r.question, automation: r.name, when: timeAgo(r.requested_at) }));
}

export async function getApproval(member: Member, id: string): Promise<ApprovalView | null> {
  const [a] = await dbAs(member, (tx) => tx`select a.id, a.run_id, a.node_id, a.status, a.details, a.requested_at, a.expires_at > now() as open, a.decided_at,
      w.name, u.name as decided_by, coalesce(r.draft_graph, v.graph) as graph
    from approval_requests a
    join execution_runs r on r.workspace_id = a.workspace_id and r.id = a.run_id
    join workflows w on w.workspace_id = r.workspace_id and w.id = r.workflow_id
    left join workflow_versions v on v.workspace_id = r.workspace_id and v.id = r.version_id
    left join users u on u.id = a.decided_by
    where a.workspace_id = ${member.workspaceId} and a.id = ${id}`);
  if (!a) return null;
  const graph = a.graph as Graph;
  const later = reach(a.node_id, neighbours(graph, "source"));
  const willDo = graph.nodes.filter((n) => later.has(n.id)).flatMap((n) => {
    const effect = findNode(n.type, n.typeVersion)?.sideEffect(n.config);
    return effect ? [`${nameOf(n)}: ${effect}`] : [];
  });
  const pending = a.status === "pending" && a.open;
  const who = `by ${a.decided_by ?? "a former member"} ${a.decided_at ? timeAgo(a.decided_at) : ""}`;
  const outcome = a.status === "approved" ? `Approved ${who}` : a.status === "rejected" ? `Rejected ${who}${a.details.comment ? `: ${a.details.comment}` : ""}` : "Closed without an answer";
  const run = await getRun(member, a.run_id);
  return {
    id: a.id, question: a.details.message, automation: a.name, when: timeAgo(a.requested_at), runId: a.run_id,
    pending, outcome: pending ? "" : outcome, willDo, data: run?.steps.find((s) => s.nodeId === a.node_id)?.input ?? "",
  };
}

export const decide = (member: Member, id: string, approved: boolean, comment: string): Promise<boolean> => dbAs(member, async (tx) => {
  const done = await orchestrator.decide(tx, member.workspaceId, id, { approved, userId: member.userId, comment });
  if (done) await audit(tx, member, approved ? "approval.approved" : "approval.rejected", "approval", id, approved ? "Approved a request" : "Rejected a request");
  return done;
});
