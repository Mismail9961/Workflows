import { findNode } from "./registry";
import type { GraphNode } from "./graph";
import { StepError, type StepContext, type StepResult } from "./node";

/** Runs one step. In mock mode nothing outside is touched: no sending, no waiting, no AI cost. */
export async function runStep(step: GraphNode, mode: "mock" | "live", context: StepContext): Promise<StepResult> {
  const node = mode === "mock" ? withSampleAccount(step) : step;
  const definition = findNode(node.type, node.typeVersion);
  if (!definition) throw new StepError("This kind of step is no longer supported.");
  const config = definition.schema.safeParse(node.config);
  if (!config.success) throw new StepError(config.error.issues[0]!.message);
  if (mode === "mock" && !definition.pure) return { kind: "done", output: definition.mock(node.config) };
  return definition.execute(node.config, context);
}

/** Mock runs never sign in anywhere, so they work before an account is connected. */
function withSampleAccount(node: GraphNode): GraphNode {
  const needsAccount = findNode(node.type, node.typeVersion)?.connector && !node.config.connectionId;
  return needsAccount ? { ...node, config: { ...node.config, connectionId: "sample" } } : node;
}
