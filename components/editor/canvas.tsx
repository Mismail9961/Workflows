import { Maximize, Plus } from "lucide-react";
import { Edge } from "@/components/platform/edge";
import { NodeCard, type NodeState } from "@/components/platform/node-card";
import { IconButton } from "@/components/ui/icon-button";
import type { EditorNode } from "./editor-data";
import { findNode } from "@/lib/workflow/registry";
import { Minimap } from "./minimap";
import { NODE_ICONS } from "./node-icons";

type CanvasProps = { nodes: EditorNode[]; selected: string | null; states: Record<string, NodeState>; onSelect: (id: string) => void; onAdd: () => void };

/** Static preview of the flow. TODO(step 5): React Flow with drag, connect, delete and duplicate. */
export function Canvas({ nodes, selected, states, onSelect, onAdd }: CanvasProps) {
  const name = (n: EditorNode) => findNode(n.type, 1)?.name;
  const node = (n: EditorNode) => (
    <button key={n.id} type="button" aria-pressed={selected === n.id} aria-label={`${n.title}. ${name(n)}`} onClick={() => onSelect(n.id)} className="rounded-lg text-left">
      <NodeCard icon={NODE_ICONS[n.type]!} title={n.title} subtitle={name(n)} state={selected === n.id ? "selected" : (states[n.id] ?? "default")} />
    </button>
  );
  const main = nodes.filter((n) => !n.side);
  return (
    <div role="region" aria-label="Automation canvas" tabIndex={0} className="relative min-h-0 flex-1 overflow-auto bg-surface [background-image:radial-gradient(rgb(var(--border-strong)/0.35)_1px,transparent_1px)] [background-size:20px_20px]">
      <div className="mx-auto flex w-max min-w-full flex-col items-center px-6 py-10">
        {main.map((n) => (<div key={n.id} className="flex flex-col items-center">{node(n)}<Edge /></div>))}
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">{nodes.filter((n) => n.side).map(node)}</div>
        <IconButton label="Add a step" variant="outline" className="mt-6 bg-background" onClick={onAdd}><Plus /></IconButton>
      </div>
      <div className="sticky bottom-4 right-4 float-right mr-4 flex flex-col gap-2">
        <IconButton label="Fit to screen" variant="outline" className="bg-background shadow-sm"><Maximize /></IconButton>
      </div>
      <Minimap />
    </div>
  );
}
