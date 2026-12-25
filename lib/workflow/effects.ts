import type { Graph } from "./graph";
import { findNode } from "./registry";
import { nameOf, neighbours, reach } from "./validate";

/** Every real action that running this automation can take. Steps that are not connected are left out. */
export function realActions(graph: Graph): { id: string; text: string }[] {
  const included = reach(graph.trigger.nodeId, neighbours(graph, "source"));
  return graph.nodes.filter((n) => included.has(n.id)).flatMap((n) => {
    const effect = findNode(n.type, n.typeVersion)?.sideEffect(n.config);
    return effect ? [{ id: n.id, text: `${nameOf(n)}: ${effect}` }] : [];
  });
}

export type StartKind = "manual" | "schedule" | "webhook";
export function startKind(graph: Graph): StartKind {
  const type = graph.nodes.find((n) => n.id === graph.trigger.nodeId)?.type;
  return type === "trigger.schedule" ? "schedule" : type === "trigger.webhook" ? "webhook" : "manual";
}
