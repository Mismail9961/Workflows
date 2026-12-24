import { findNode } from "./registry";
import type { GraphNode } from "./graph";
import { StepError, type StepContext, type StepResult } from "./node";

/** Runs one step. In mock mode nothing outside is touched: no sending, no waiting, no AI cost. */
export async function runStep(node: GraphNode, mode: "mock" | "live", context: StepContext): Promise<StepResult> {
  const definition = findNode(node.type, node.typeVersion);
  if (!definition) throw new StepError("This kind of step is no longer supported.");
  const config = definition.schema.safeParse(node.config);
  if (!config.success) throw new StepError(config.error.issues[0]!.message);
  if (mode === "mock" && !definition.pure) return { kind: "done", output: definition.mock(node.config) };
  return definition.execute(node.config, context);
}
