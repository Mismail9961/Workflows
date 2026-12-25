"use client";

import "@xyflow/react/style.css";
import "./canvas.css";
import { Background, Controls, MiniMap, ReactFlow, type Connection, type Edge, type OnEdgesChange, type OnNodesChange, useNodesInitialized, useReactFlow } from "@xyflow/react";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import type { NodeState } from "@/components/platform/node-card";
import { connect, linkProblem, moveNodes, portsOf, reconnect, type Link } from "@/lib/workflow/edit";
import type { Graph } from "@/lib/workflow/graph";
import { findNode, isTrigger } from "@/lib/workflow/registry";
import { nameOf, type Issue } from "@/lib/workflow/validate";
import { StepNode, type StepNodeType } from "./step-node";

export type Selection = { nodes: string[]; edges: string[] };
type CanvasProps = {
  graph: Graph; issues: Issue[]; states: Record<string, NodeState>; selection: Selection;
  onSelect: (selection: Selection) => void; onOpen: (id: string) => void; onChange: (edit: (graph: Graph) => Graph) => void;
};
type Point = { x: number; y: number };

export const FIT = { maxZoom: 1, padding: "8%" } as const;
const nodeTypes = { step: StepNode };
const LABELS = {
  "node.a11yDescription.default": "Press Enter to open the step. When selected, use the arrow keys to move it and Delete to remove it.",
  "edge.a11yDescription.default": "Press Enter to select the line, then Delete to remove it.",
  "controls.zoomIn.ariaLabel": "Zoom in", "controls.zoomOut.ariaLabel": "Zoom out", "controls.fitView.ariaLabel": "Fit to screen", "minimap.ariaLabel": "Overview map",
};
const toLink = (c: Connection | Edge): Link => ({ source: c.source, sourcePort: c.sourceHandle ?? "out", target: c.target });

/** Applies React Flow's select changes to our list of selected ids. */
function select(ids: string[], changes: Iterable<{ type: string }>): string[] {
  const next = new Set(ids);
  for (const change of changes) {
    if (change.type !== "select") continue;
    const { id, selected } = change as { type: string; id: string; selected: boolean };
    if (selected) next.add(id); else next.delete(id);
  }
  return next.size === ids.length && ids.every((id) => next.has(id)) ? ids : [...next];
}

/** Draws the automation. The graph is the source of truth; only sizes and a drag in progress live here. */
export function Canvas({ graph, issues, states, selection, onSelect, onOpen, onChange }: CanvasProps) {
  const [sizes, setSizes] = useState<Record<string, { width: number; height: number }>>({});
  const [dragging, setDragging] = useState<Record<string, Point>>({});

  // React Flow's own fitView can run when only the first step has a size, and then shows just that one.
  const { fitView } = useReactFlow();
  const measured = useNodesInitialized();
  const fitted = useRef(false);
  useEffect(() => {
    if (!measured || fitted.current) return;
    fitted.current = true;
    void fitView(FIT);
  }, [measured, fitView]);

  const nodes = useMemo<StepNodeType[]>(() => graph.nodes.map((n) => {
    const problems = issues.filter((i) => i.level === "error" && i.nodeId === n.id).length;
    const kind = findNode(n.type, n.typeVersion)?.name ?? "Unknown step";
    return {
      id: n.id, type: "step", position: dragging[n.id] ?? n.position, measured: sizes[n.id], selected: selection.nodes.includes(n.id),
      ariaLabel: `${nameOf(n)}, ${kind}${problems ? ", needs setup" : ""}`,
      data: { type: n.type, title: nameOf(n), subtitle: n.label ? kind : "", ports: portsOf(n), isStart: isTrigger(n.type), problems, state: states[n.id] ?? "default" },
    };
  }), [graph.nodes, issues, states, selection.nodes, sizes, dragging]);

  const edges = useMemo<Edge[]>(() => graph.edges.map((e) => {
    const [source, target] = [e.source, e.target].map((id) => graph.nodes.find((n) => n.id === id));
    return {
      id: e.id, source: e.source, sourceHandle: e.sourcePort, target: e.target, targetHandle: "in", selected: selection.edges.includes(e.id),
      ariaLabel: source && target ? `Line from ${nameOf(source)} to ${nameOf(target)}` : undefined,
    };
  }), [graph, selection.edges]);

  const onNodesChange: OnNodesChange<StepNodeType> = (changes) => {
    const moved: Record<string, Point> = {};
    const held: Record<string, Point> = {};
    const measured: typeof sizes = {};
    for (const change of changes) {
      if (change.type === "dimensions" && change.dimensions) measured[change.id] = change.dimensions;
      if (change.type === "position" && change.position) (change.dragging ? held : moved)[change.id] = { ...change.position };
    }
    if (Object.keys(measured).length) setSizes((all) => ({ ...all, ...measured }));
    if (Object.keys(held).length) setDragging((all) => ({ ...all, ...held }));
    if (Object.keys(moved).length) {
      setDragging({});
      const real = graph.nodes.some((n) => moved[n.id] && (moved[n.id]!.x !== n.position.x || moved[n.id]!.y !== n.position.y));
      if (real) onChange((g) => moveNodes(g, moved));
    }
    const next = select(selection.nodes, changes);
    if (next !== selection.nodes) onSelect({ nodes: next, edges: next.length ? [] : selection.edges });
  };
  const onEdgesChange: OnEdgesChange = (changes) => {
    const next = select(selection.edges, changes);
    if (next !== selection.edges) onSelect({ nodes: next.length ? [] : selection.nodes, edges: next });
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const id = event.key === "Enter" && (event.target as HTMLElement).closest(".react-flow__node")?.getAttribute("data-id");
    if (id) onOpen(id);
  };

  return (
    <div role="region" aria-label="Automation canvas" className="relative min-h-0 flex-1" onKeyDown={onKeyDown}>
      <ReactFlow
        nodes={nodes} edges={edges} nodeTypes={nodeTypes}
        onNodesChange={onNodesChange} onEdgesChange={onEdgesChange}
        onNodeClick={(event, node) => { if (!event.shiftKey && !event.metaKey && !event.ctrlKey) onOpen(node.id); }}
        onConnect={(c) => onChange((g) => connect(g, toLink(c)))}
        onReconnect={(edge, c) => onChange((g) => reconnect(g, edge.id, toLink(c)))}
        isValidConnection={(c) => !linkProblem(graph, toLink(c), "id" in c ? c.id : undefined)}
        deleteKeyCode={null} multiSelectionKeyCode={["Meta", "Control", "Shift"]} connectionRadius={40}
        fitViewOptions={FIT} attributionPosition="bottom-center" minZoom={0.2} ariaLabelConfig={LABELS}
      >
        <Background gap={20} />
        <Controls showInteractive={false} position="bottom-right" />
        <MiniMap pannable zoomable position="bottom-left" className="hidden rounded-md border md:block" />
      </ReactFlow>
    </div>
  );
}
