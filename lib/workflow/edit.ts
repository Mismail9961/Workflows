import type { Data } from "./node";
import type { Graph, GraphEdge, GraphNode } from "./graph";
import { findNode, isTrigger, NODE_DEFINITIONS } from "./registry";
import { neighbours, reach } from "./validate";

// Every change to an automation, as plain functions that return a new graph. The editor adds undo on top.

export const STEP_GAP = { x: 300, y: 130 };
type Position = GraphNode["position"];
export type Link = { source: string; sourcePort: string; target: string };

export function emptyGraph(name: string): Graph {
  return {
    schemaVersion: "1.0", name, trigger: { nodeId: "step-1" },
    nodes: [{ id: "step-1", type: "trigger.manual", typeVersion: 1, position: { x: 0, y: 0 }, config: {} }],
    edges: [], settings: { timezone: "UTC" },
  };
}

function nextId(prefix: "step" | "edge", items: { id: string }[]) {
  const used = items.map((i) => Number(new RegExp(`^${prefix}-(\\d+)$`).exec(i.id)?.[1] ?? 0));
  return `${prefix}-${Math.max(0, ...used) + 1}`;
}

export const portsOf = (node: GraphNode) => findNode(node.type, node.typeVersion)?.ports(node.config) ?? [];

/** Why two steps cannot be connected, or null when they can. `ignoreEdge` is the line being moved. */
export function linkProblem(graph: Graph, link: Link, ignoreEdge?: string): string | null {
  const edges = graph.edges.filter((e) => e.id !== ignoreEdge);
  const [source, target] = [link.source, link.target].map((id) => graph.nodes.find((n) => n.id === id));
  if (!source || !target || !portsOf(source).some((p) => p.id === link.sourcePort)) return "That step is no longer here.";
  if (isTrigger(target.type)) return "Nothing can lead back into the start.";
  if (source.id === target.id || reach(target.id, neighbours({ ...graph, edges }, "source")).has(source.id)) return "That would make an endless loop.";
  if (edges.some((e) => e.source === link.source && e.sourcePort === link.sourcePort && e.target === link.target)) return "These steps are already connected.";
  return null;
}

export function connect(graph: Graph, link: Link): Graph {
  if (linkProblem(graph, link)) return graph;
  return { ...graph, edges: [...graph.edges, { id: nextId("edge", graph.edges), ...link, targetPort: "in" }] };
}

export function reconnect(graph: Graph, edgeId: string, link: Link): Graph {
  if (linkProblem(graph, link, edgeId)) return graph;
  return { ...graph, edges: graph.edges.map((e) => (e.id === edgeId ? { ...e, ...link } : e)) };
}

/** Adds a step after another one and connects them. A new start replaces the old one and keeps its lines. */
export function addNode(graph: Graph, type: string, afterId?: string): { graph: Graph; id: string } {
  const definition = NODE_DEFINITIONS.find((n) => n.type === type);
  if (!definition) return { graph, id: "" };
  const fresh = { type, typeVersion: definition.version, config: structuredClone(definition.defaults) as Data };
  const start = graph.nodes.find((n) => isTrigger(n.type));
  if (isTrigger(type) && start) {
    const nodes = graph.nodes.map((n) => (n.id === start.id ? { id: n.id, position: n.position, ...fresh } : n));
    return { graph: { ...graph, trigger: { nodeId: start.id }, nodes }, id: start.id };
  }
  const id = nextId("step", graph.nodes);
  if (isTrigger(type)) {
    const left = Math.min(STEP_GAP.x, ...graph.nodes.map((n) => n.position.x)) - STEP_GAP.x;
    return { graph: { ...graph, trigger: { nodeId: id }, nodes: [...graph.nodes, { id, ...fresh, position: { x: left, y: 0 } }] }, id };
  }
  const after = graph.nodes.find((n) => n.id === afterId) ?? graph.nodes.at(-1);
  const position = freeSpot(graph.nodes, after ? { x: after.position.x + STEP_GAP.x, y: after.position.y } : { x: 0, y: 0 });
  const added = { ...graph, nodes: [...graph.nodes, { id, ...fresh, position }] };
  // The first path that leads nowhere yet, so "If / else" fills Yes and then No.
  const ports = after ? portsOf(after) : [];
  const port = ports.find((p) => !graph.edges.some((e) => e.source === after!.id && e.sourcePort === p.id)) ?? ports[0];
  return { graph: after && port ? connect(added, { source: after.id, sourcePort: port.id, target: id }) : added, id };
}

/** Moves down until no other step is in the way. */
function freeSpot(nodes: GraphNode[], wanted: Position): Position {
  const spot = { ...wanted };
  const taken = () => nodes.some((n) => Math.abs(n.position.x - spot.x) < 240 && Math.abs(n.position.y - spot.y) < 90);
  while (taken()) spot.y += STEP_GAP.y;
  return spot;
}

export function removeItems(graph: Graph, nodeIds: string[], edgeIds: string[] = []): Graph {
  const gone = new Set(nodeIds);
  return {
    ...graph,
    nodes: graph.nodes.filter((n) => !gone.has(n.id)),
    edges: graph.edges.filter((e) => !edgeIds.includes(e.id) && !gone.has(e.source) && !gone.has(e.target)),
  };
}

/** Copies steps and the lines between them. The start is left out, because there can be only one. */
export function duplicate(graph: Graph, nodeIds: string[]): { graph: Graph; ids: string[] } {
  const originals = graph.nodes.filter((n) => nodeIds.includes(n.id) && !isTrigger(n.type));
  const copies = new Map<string, string>();
  const nodes = [...graph.nodes];
  for (const node of originals) {
    const id = nextId("step", nodes);
    copies.set(node.id, id);
    nodes.push({ ...structuredClone(node), id, position: freeSpot(nodes, { x: node.position.x, y: node.position.y + STEP_GAP.y }) });
  }
  const edges: GraphEdge[] = [...graph.edges];
  for (const edge of graph.edges) {
    const [source, target] = [copies.get(edge.source), copies.get(edge.target)];
    if (source && target) edges.push({ ...edge, id: nextId("edge", edges), source, target });
  }
  return { graph: { ...graph, nodes, edges }, ids: [...copies.values()] };
}

export const moveNodes = (graph: Graph, to: Record<string, Position>): Graph =>
  ({ ...graph, nodes: graph.nodes.map((n) => (to[n.id] ? { ...n, position: to[n.id]! } : n)) });

/** Changes a step's name or settings. Lines from a path that was removed go with it. */
export function changeNode(graph: Graph, id: string, change: { label?: string; config?: Data }): Graph {
  const nodes = graph.nodes.map((n) => (n.id === id ? { ...n, ...change } : n));
  const ports = new Set(portsOf(nodes.find((n) => n.id === id)!).map((p) => p.id));
  return { ...graph, nodes, edges: graph.edges.filter((e) => e.source !== id || ports.has(e.sourcePort)) };
}

/** Lines steps up in columns, by how many steps come before them. */
export function tidy(graph: Graph): Graph {
  const before = neighbours(graph, "target");
  const depths = new Map<string, number>();
  const depth = (id: string, path: string[]): number => {
    if (path.includes(id)) return 0; // a loop: validation reports it
    if (!depths.has(id)) depths.set(id, Math.max(-1, ...(before.get(id) ?? []).map((b) => depth(b, [...path, id]))) + 1);
    return depths.get(id)!;
  };
  const columns = new Map<number, GraphNode[]>();
  for (const node of [...graph.nodes].sort((a, b) => a.position.y - b.position.y)) {
    const column = depth(node.id, []);
    columns.set(column, [...(columns.get(column) ?? []), node]);
  }
  const to: Record<string, Position> = {};
  for (const [column, nodes] of columns) {
    nodes.forEach((n, row) => { to[n.id] = { x: column * STEP_GAP.x, y: (row - (nodes.length - 1) / 2) * STEP_GAP.y }; });
  }
  return moveNodes(graph, to);
}
