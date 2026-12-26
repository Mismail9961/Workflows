"use client";

import { Handle, Position, useUpdateNodeInternals, type Node, type NodeProps } from "@xyflow/react";
import { useEffect } from "react";
import { NodeCard, type NodeState } from "@/components/platform/node-card";
import type { Port } from "@/lib/workflow/node";
import { NODE_ICONS } from "./node-icons";

export type StepNodeType = Node<{ type: string; title: string; subtitle: string; ports: Port[]; isStart: boolean; problems: number; state: NodeState }, "step">;

/** One step on the canvas. Steps with several ways out list them under the card, each with its own dot. */
export function StepNode({ id, data, selected }: NodeProps<StepNodeType>) {
  const updateInternals = useUpdateNodeInternals();
  const portKey = data.ports.map((p) => p.id).join();
  // Lines are drawn to measured dots, so measure again when a path is added or removed.
  useEffect(() => updateInternals(id), [updateInternals, id, portKey]);
  const [only] = data.ports;
  return (
    <div className="w-60">
      <div className="relative">
        {!data.isStart && <Handle type="target" id="in" position={Position.Left} />}
        <NodeCard
          icon={NODE_ICONS[data.type]!} title={data.title} subtitle={data.subtitle} state={data.state}
          note={data.problems ? "Set up" : undefined} className={selected ? "w-60 border-foreground ring-1 ring-foreground" : "w-60"}
        />
        {data.ports.length === 1 && <Handle type="source" id={only!.id} position={Position.Right} />}
      </div>
      {data.ports.length > 1 && (
        <ul className="mr-2 text-right text-xs text-muted-foreground">
          {data.ports.map((p) => (
            <li key={p.id} className="relative py-1.5 pl-6 pr-3"><span className="block truncate">{p.label}</span><Handle type="source" id={p.id} position={Position.Right} /></li>
          ))}
        </ul>
      )}
    </div>
  );
}
