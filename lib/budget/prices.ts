import type { Graph } from "@/lib/workflow/graph";
import { neighbours, reach } from "@/lib/workflow/validate";

/** Placeholder prices, in millionths of a dollar. Change the version together with them: every charge names it. */
export const PRICE_VERSION = 1;
const STEP = 1000; // $0.001 for each live step
const SECOND = 100; // $0.0001 for each second of work
const USUAL_SECONDS = 2;

export type Charge = { kind: "step" | "compute" | "ai"; quantity: number; micros: number };

export function chargesFor(elapsedMs: number, aiMicros: number): Charge[] {
  const seconds = Math.ceil(elapsedMs / 100) / 10;
  const charges: Charge[] = [{ kind: "step", quantity: 1, micros: STEP }, { kind: "compute", quantity: seconds, micros: Math.round(seconds * SECOND) }];
  return aiMicros > 0 ? [...charges, { kind: "ai", quantity: 1, micros: aiMicros }] : charges;
}

/** What one run usually costs at most, without paid AI models. Set aside when a run starts. */
export function estimateRun(graph: Graph): number {
  return (reach(graph.trigger.nodeId, neighbours(graph, "source")).size + 1) * (STEP + USUAL_SECONDS * SECOND);
}
