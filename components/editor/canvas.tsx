import { Maximize, Plus } from "lucide-react";
import { Edge } from "@/components/platform/edge";
import { NodeCard, type NodeState } from "@/components/platform/node-card";
import { IconButton } from "@/components/ui/icon-button";
import { NODES, type EditorNode } from "./editor-data";
import { Minimap } from "./minimap";

type CanvasProps = { selected: string | null; states: Record<string, NodeState>; onSelect: (id: string) => void; onAdd: () => void };

/** Static preview of the flow. TODO(step 5): React Flow with drag, connect, delete and duplicate. */
export function Canvas({ selected, states, onSelect, onAdd }: CanvasProps) {
  const node = (n: EditorNode) => (
    <button key={n.id} type="button" aria-pressed={selected === n.id} aria-label={`${n.title}. ${n.subtitle}`} onClick={() => onSelect(n.id)} className="rounded-lg text-left">
      <NodeCard icon={n.icon} title={n.title} subtitle={n.subtitle} state={selected === n.id ? "selected" : (states[n.id] ?? "default")} />
    </button>
  );
  const main = NODES.filter((n) => !n.side);
  return (
    <div role="region" aria-label="Automation canvas" tabIndex={0} className="relative min-h-0 flex-1 overflow-auto bg-surface [background-image:radial-gradient(rgb(var(--border-strong)/0.35)_1px,transparent_1px)] [background-size:20px_20px]">
      <div className="mx-auto flex w-max min-w-full flex-col items-center px-6 py-10">
        {main.map((n) => (<div key={n.id} className="flex flex-col items-center">{node(n)}<Edge /></div>))}
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">{NODES.filter((n) => n.side).map(node)}</div>
        <IconButton label="Add a step" variant="outline" className="mt-6 bg-background" onClick={onAdd}><Plus /></IconButton>
      </div>
      <div className="sticky bottom-4 right-4 float-right mr-4 flex flex-col gap-2">
        <IconButton label="Fit to screen" variant="outline" className="bg-background shadow-sm"><Maximize /></IconButton>
      </div>
      <Minimap />
    </div>
  );
}
