import type { Member } from "@/lib/auth/member";
import { getAutomation } from "@/lib/automations/store";
import { connectionProblem } from "@/lib/connections/store";
import { dbAs } from "@/lib/db/sql";
import { orchestrator } from "@/lib/orchestrator/postgres";
import type { RunMode } from "@/lib/orchestrator/types";
import type { Graph } from "@/lib/workflow/graph";
import { StepError, type Data } from "@/lib/workflow/node";
import { isTrigger } from "@/lib/workflow/registry";
import { checkNode, validateGraph } from "@/lib/workflow/validate";
import { audit } from "@/lib/team/audit";

export type TestRequest = { workflowId: string; mode: RunMode; payload: Data; /** Only this step instead of everything. */ nodeId?: string };
export type Started = { runId: string } | { error: string };

/** A graph with one step, started by hand with the sample data as its input. */
export function onlyStep(graph: Graph, nodeId: string): Graph | null {
  const node = graph.nodes.find((n) => n.id === nodeId);
  if (!node || isTrigger(node.type)) return null;
  const start = "test-start";
  return {
    ...graph, trigger: { nodeId: start },
    nodes: [{ id: start, type: "trigger.manual", typeVersion: 1, label: "Sample data", position: { x: 0, y: 0 }, config: {} }, node],
    edges: [{ id: "test-line", source: start, sourcePort: "out", target: nodeId, targetPort: "in" }],
  };
}

/** Runs a copy of the saved draft. Later edits do not change a run that already started. */
export async function startTest(member: Member, { workflowId, mode, payload, nodeId }: TestRequest): Promise<Started> {
  const automation = await getAutomation(member, workflowId);
  if (!automation) return { error: "This automation was deleted." };
  const draft = automation.draft.graph;
  const graph = nodeId ? onlyStep(draft, nodeId) : draft;
  if (!graph) return { error: "This step cannot be tested by itself." };
  const issues = (nodeId ? graph.nodes.flatMap(checkNode) : validateGraph(graph))
    .filter((i) => i.level === "error" && !(mode === "mock" && i.field === "connectionId")); // mock runs need no account
  if (issues.length) return { error: `Fix this first: ${issues[0]!.message}` };
  const problem = mode === "live" ? await connectionProblem(member, graph) : null;
  if (problem) return { error: problem };
  try {
    return await dbAs(member, async (tx) => {
      const runId = await orchestrator.start(tx, {
        workspaceId: member.workspaceId, workflowId, createdBy: member.userId, mode, payload, source: "test", target: { graph },
      });
      if (mode === "live") await audit(tx, member, "run.live_test", "run", runId, `Started a live test of ${automation.name}`);
      return { runId };
    });
  } catch (error) {
    if (error instanceof StepError) return { error: error.message };
    throw error;
  }
}
