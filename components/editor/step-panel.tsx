"use client";

import { Copy, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { changeNode } from "@/lib/workflow/edit";
import type { Graph, GraphNode } from "@/lib/workflow/graph";
import { findNode, isTrigger } from "@/lib/workflow/registry";
import type { Issue } from "@/lib/workflow/validate";
import { NodeForm, type ConnectionOption } from "./node-form";
import { StepLinks } from "./step-links";
import { StepTest } from "./step-test";
import type { TestRun } from "./use-test-run";

type StepPanelProps = {
  graph: Graph; node: GraphNode; issues: Issue[]; connections: ConnectionOption[]; onChange: (edit: (graph: Graph) => Graph, merge?: string) => void;
  test: TestRun; onTested: (ok: boolean) => void; onDuplicate: () => void; onDelete: () => void;
};

/** Settings and test for one step. */
export function StepPanel({ graph, node, issues, connections, onChange, test, onTested, onDuplicate, onDelete }: StepPanelProps) {
  const definition = findNode(node.type, node.typeVersion);
  const mine = issues.filter((i) => i.nodeId === node.id && i.level === "error");
  const title = node.label || definition?.name || "Unknown step";
  return (
    <section aria-label={`${title} settings`} className="flex h-full min-h-0 flex-col">
      <header className="border-b p-4 pr-14"><h2 className="truncate text-lg font-medium">{title}</h2><p className="text-sm text-muted-foreground">{definition?.description ?? "This kind of step is not supported. Delete it."}</p></header>
      {definition && (
        <Tabs defaultValue="settings" className="flex min-h-0 flex-1 flex-col">
          <TabsList className="px-2"><TabsTrigger value="settings">Settings</TabsTrigger><TabsTrigger value="test">Test</TabsTrigger></TabsList>
          <TabsContent value="settings" className="space-y-4 overflow-y-auto p-4">
            <FormField label="Name"><Input value={node.label ?? ""} placeholder={definition.name} maxLength={80} onChange={(e) => onChange((g) => changeNode(g, node.id, { label: e.target.value }), `label:${node.id}`)} /></FormField>
            <NodeForm definition={definition} config={node.config} issues={mine} connections={connections} onChange={(config, key) => onChange((g) => changeNode(g, node.id, { config }), `${node.id}:${key}`)} />
            <p role="status" className="text-xs text-muted-foreground">{mine.length ? `${mine.length} ${mine.length === 1 ? "thing" : "things"} still to fill in or fix.` : "This step is set up."}</p>
            <StepLinks graph={graph} node={node} onChange={onChange} />
          </TabsContent>
          <TabsContent value="test" className="overflow-y-auto p-4"><StepTest graph={graph} node={node} test={test} onTested={onTested} /></TabsContent>
        </Tabs>
      )}
      <footer className="mt-auto flex gap-2 border-t p-4">
        {!isTrigger(node.type) && <Button variant="outline" size="sm" onClick={onDuplicate}><Copy aria-hidden />Duplicate step</Button>}
        <Button variant="outline" size="sm" onClick={onDelete}><Trash2 aria-hidden />Delete step</Button>
      </footer>
    </section>
  );
}
