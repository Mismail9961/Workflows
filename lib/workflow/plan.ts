import type { Graph } from "./graph";
import { neighbours, reach } from "./validate";

export type StepStatus = "pending" | "running" | "waiting" | "retrying" | "succeeded" | "failed" | "skipped" | "approval_required" | "cancelled";
export type StepState = { nodeId: string; status: StepStatus; port: string | null };
export type Plan = { ready: string[]; skipped: string[]; /** Nothing is left to do. */ complete: boolean };

/**
 * Decides what a run does next. A step starts once every step leading to it has finished or been skipped,
 * and at least one of them took the path that leads here. If none did, the step is skipped.
 * Failed and cancelled steps count as not run yet, which is what makes retrying a run work.
 */
export function planNext(graph: Graph, steps: StepState[]): Plan {
  const included = [graph.trigger.nodeId, ...reach(graph.trigger.nodeId, neighbours(graph, "source"))];
  const state = new Map(steps.filter((s) => s.status !== "failed" && s.status !== "cancelled").map((s) => [s.nodeId, s]));
  const ready: string[] = [];
  const skipped: string[] = [];
  for (let changed = true; changed; ) {
    changed = false;
    for (const id of included) {
      if (state.has(id) || ready.includes(id)) continue;
      const lines = graph.edges.filter((e) => e.target === id && included.includes(e.source));
      const settled = lines.every((e) => ["succeeded", "skipped"].includes(state.get(e.source)?.status ?? ""));
      if (!settled) continue;
      const taken = lines.some((e) => state.get(e.source)!.status === "succeeded" && (state.get(e.source)!.port ?? "out") === e.sourcePort);
      if (taken || id === graph.trigger.nodeId) ready.push(id);
      else {
        skipped.push(id);
        state.set(id, { nodeId: id, status: "skipped", port: null });
        changed = true;
      }
    }
  }
  return { ready, skipped, complete: included.every((id) => ["succeeded", "skipped"].includes(state.get(id)?.status ?? "")) };
}
