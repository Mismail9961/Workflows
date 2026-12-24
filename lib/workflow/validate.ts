import type { Graph, GraphNode } from "./graph";
import { findNode, isTrigger } from "./registry";
import { references } from "./template";

/** Errors stop publishing; warnings do not. `field` is the setting to fix. */
export type Issue = { level: "error" | "warning"; message: string; nodeId?: string; edgeId?: string; field?: string };

export const nameOf = (node: GraphNode) => node.label || findNode(node.type, node.typeVersion)?.name || "Step";

export function checkNode(node: GraphNode): Issue[] {
  const definition = findNode(node.type, node.typeVersion);
  if (!definition) return [{ level: "error", nodeId: node.id, message: "This kind of step is not supported." }];
  const parsed = definition.schema.safeParse(node.config);
  if (parsed.success) return [];
  return parsed.error.issues.map((issue) => ({
    level: "error", nodeId: node.id, message: issue.message, field: issue.path.length ? String(issue.path[0]) : undefined,
  }));
}

function checkTrigger(graph: Graph): Issue[] {
  const triggers = graph.nodes.filter((n) => isTrigger(n.type));
  if (triggers.length === 0) return [{ level: "error", message: "Add a step that starts the automation." }];
  if (triggers.length > 1) return triggers.slice(1).map((n) => ({ level: "error", nodeId: n.id, message: "An automation can only start one way. Remove this step." }));
  if (triggers[0]!.id !== graph.trigger.nodeId) return [{ level: "error", nodeId: triggers[0]!.id, message: "This step is not set as the start." }];
  return [];
}

function checkEdges(graph: Graph, nodes: Map<string, GraphNode>): Issue[] {
  const issues: Issue[] = [];
  const seen = new Set<string>();
  for (const edge of graph.edges) {
    const [source, target] = [nodes.get(edge.source), nodes.get(edge.target)];
    const fail = (message: string) => issues.push({ level: "error", edgeId: edge.id, nodeId: source?.id, message });
    if (!source || !target) { fail("A line leads to a step that no longer exists. Remove it."); continue; }
    const ports = findNode(source.type, source.typeVersion)?.ports(source.config) ?? [];
    if (!ports.some((p) => p.id === edge.sourcePort)) fail(`A line from “${nameOf(source)}” uses a path that no longer exists. Reconnect it.`);
    if (isTrigger(target.type)) fail("Nothing can lead back into the start.");
    const key = JSON.stringify([edge.source, edge.sourcePort, edge.target]);
    if (seen.has(key)) fail("Two lines connect the same steps. Remove one.");
    seen.add(key);
  }
  return issues;
}

export function neighbours(graph: Graph, from: "source" | "target") {
  const to = from === "source" ? "target" : "source";
  const map = new Map<string, string[]>();
  for (const edge of graph.edges) map.set(edge[from], [...(map.get(edge[from]) ?? []), edge[to]]);
  return map;
}

/** Everything reachable from a step, not counting the step itself unless a loop leads back to it. */
export function reach(start: string, next: Map<string, string[]>): Set<string> {
  const found = new Set<string>();
  const queue = [...(next.get(start) ?? [])];
  while (queue.length) {
    const id = queue.pop()!;
    if (found.has(id)) continue;
    found.add(id);
    queue.push(...(next.get(id) ?? []));
  }
  return found;
}

/** All the reasons an automation cannot run as it is. An empty list, or only warnings, means it can. */
export function validateGraph(graph: Graph): Issue[] {
  const nodes = new Map(graph.nodes.map((n) => [n.id, n]));
  if (nodes.size !== graph.nodes.length) return [{ level: "error", message: "Two steps have the same id." }];
  const issues = [...checkTrigger(graph), ...checkEdges(graph, nodes), ...graph.nodes.flatMap(checkNode)];
  const [after, before] = [neighbours(graph, "source"), neighbours(graph, "target")];
  const running = reach(graph.trigger.nodeId, after);
  for (const node of graph.nodes) {
    const earlier = reach(node.id, before);
    if (earlier.has(node.id)) issues.push({ level: "error", nodeId: node.id, message: `“${nameOf(node)}” leads back to itself. Remove a line to break the loop.` });
    else if (!isTrigger(node.type) && !running.has(node.id)) issues.push({ level: "warning", nodeId: node.id, message: `“${nameOf(node)}” is not connected, so it will not run.` });
    for (const path of references(node.config)) {
      const [root, id] = path.split(".");
      if (root === "steps" && id && !earlier.has(id)) issues.push({ level: "error", nodeId: node.id, message: `“${nameOf(node)}” uses data from a step that does not come before it.` });
    }
  }
  return issues;
}
