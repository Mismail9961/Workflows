"use client";

import { X } from "lucide-react";
import { IconButton } from "@/components/ui/icon-button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { connect, linkProblem, portsOf, removeItems } from "@/lib/workflow/edit";
import type { Graph, GraphNode } from "@/lib/workflow/graph";
import { nameOf } from "@/lib/workflow/validate";

/** Connects steps without dragging, for keyboards, screen readers and small screens. */
export function StepLinks({ graph, node, onChange }: { graph: Graph; node: GraphNode; onChange: (edit: (graph: Graph) => Graph) => void }) {
  const ports = portsOf(node);
  return (
    <fieldset className="space-y-3 border-t pt-4">
      <legend className="sr-only">What happens next</legend>
      <p aria-hidden className="text-sm font-medium">What happens next</p>
      {ports.map((port) => {
        const lines = graph.edges.filter((e) => e.source === node.id && e.sourcePort === port.id);
        const options = graph.nodes.filter((n) => !linkProblem(graph, { source: node.id, sourcePort: port.id, target: n.id }));
        const name = ports.length > 1 ? port.label : "Next";
        return (
          <div key={port.id} className="space-y-1.5">
            {ports.length > 1 && <p className="text-xs text-muted-foreground">{port.label}</p>}
            {lines.map((line) => {
              const target = graph.nodes.find((n) => n.id === line.target);
              const label = target ? nameOf(target) : "Missing step";
              return (
                <div key={line.id} className="flex items-center justify-between gap-2 rounded-md border pl-3 text-sm">
                  <span className="truncate">{label}</span>
                  <IconButton label={`Disconnect ${label}`} onClick={() => onChange((g) => removeItems(g, [], [line.id]))}><X /></IconButton>
                </div>
              );
            })}
            {options.length > 0 && (
              <Select value="" onValueChange={(target) => onChange((g) => connect(g, { source: node.id, sourcePort: port.id, target }))}>
                <SelectTrigger aria-label={`${name}: connect to`}><SelectValue placeholder="Connect to…" /></SelectTrigger>
                <SelectContent>{options.map((n) => <SelectItem key={n.id} value={n.id}>{nameOf(n)}</SelectItem>)}</SelectContent>
              </Select>
            )}
            {lines.length === 0 && options.length === 0 && <p className="text-sm text-muted-foreground">Nothing. The run ends here.</p>}
          </div>
        );
      })}
    </fieldset>
  );
}
