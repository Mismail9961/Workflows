import type { Graph, GraphNode } from "./graph";
import type { Data, StepContext } from "./node";
import { webhookExample } from "./nodes/trigger-webhook";
import { findNode, isTrigger } from "./registry";
import { runStep } from "./run-step";
import { buildData, type StepOutput } from "./template";
import { neighbours, reach } from "./validate";

const refuse = () => Promise.reject(new Error("Mock runs do not reach outside."));
export const mockContext = (data: Data): StepContext => ({ data, http: refuse, ai: refuse, authHeaders: refuse });

/** What the start of an automation hands on in a test. */
export const startData = (node: GraphNode): Data =>
  node.type === "trigger.webhook" ? webhookExample(node.config) : (findNode(node.type, node.typeVersion)?.fixture.data ?? {});

/** What a step would probably receive, made by mock-running the steps before it. Nothing leaves this device. */
export async function sampleInput(graph: Graph, nodeId: string): Promise<Data> {
  const node = graph.nodes.find((n) => n.id === nodeId);
  if (node && isTrigger(node.type)) return startData(node);
  const before = neighbours(graph, "target");
  const waiting = [...reach(nodeId, before)].filter((id) => id !== nodeId);
  const done: StepOutput[] = [];
  while (waiting.length) {
    // The next step whose own inputs are all ready. With a loop there is none, so stop.
    const index = waiting.findIndex((id) => !(before.get(id) ?? []).some((b) => waiting.includes(b)));
    if (index < 0) break;
    const [id] = waiting.splice(index, 1);
    const step = graph.nodes.find((n) => n.id === id);
    if (!step) continue;
    const data = isTrigger(step.type) ? startData(step) : buildData(done);
    const result = await runStep(step, "mock", mockContext(data)).catch(() => null); // not set up yet
    if (result?.kind === "done") done.push({ nodeId: step.id, output: result.output });
  }
  const { steps, ...data } = buildData(done);
  return { ...data, ...(Object.keys(steps as Data).length ? { steps } : {}) };
}
