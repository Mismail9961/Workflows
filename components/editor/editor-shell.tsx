"use client";

import { ReactFlowProvider, useReactFlow } from "@xyflow/react";
import { useMemo, useState } from "react";
import type { NodeState } from "@/components/platform/node-card";
import { NodeDrawerList } from "@/components/platform/node-drawer";
import { Button } from "@/components/ui/button";
import { addNode, duplicate, removeItems, tidy } from "@/lib/workflow/edit";
import type { Graph } from "@/lib/workflow/graph";
import type { Data } from "@/lib/workflow/node";
import { NODE_DEFINITIONS } from "@/lib/workflow/registry";
import { nameOf, validateGraph } from "@/lib/workflow/validate";
import { Canvas, FIT, type Selection } from "./canvas";
import { CheckModal } from "./check-modal";
import { NODE_ICONS } from "./node-icons";
import type { ConnectionOption } from "./node-form";
import { PanelHost } from "./panel-host";
import { PublishModal } from "./publish-modal";
import { RunBar } from "./run-bar";
import { RunModal } from "./run-modal";
import { StepPanel } from "./step-panel";
import { Toolbar } from "./toolbar";
import { useEditor } from "./use-editor";
import { useShortcuts } from "./use-shortcuts";
import { useTestRun } from "./use-test-run";

type EditorProps = { id: string; draft: { graph: Graph; revision: number }; connections: ConnectionOption[] };
const STEP_OPTIONS = NODE_DEFINITIONS.map((n) => ({ id: n.type, label: n.name, description: n.description, icon: NODE_ICONS[n.type]! }));
const NONE: Selection = { nodes: [], edges: [] };

export default function EditorShell(props: EditorProps) {
  return <ReactFlowProvider><Editor {...props} /></ReactFlowProvider>;
}

function Editor({ id, draft, connections }: EditorProps) {
  const editor = useEditor(id, draft);
  const { graph, change } = editor;
  const flow = useReactFlow();
  const [picked, setPicked] = useState<Selection>(NONE);
  const [panel, setPanel] = useState<"settings" | "library" | "check" | "publish" | "test" | null>(null);
  const [tests, setTests] = useState<Record<string, { config: Data; ok: boolean }>>({});
  const test = useTestRun(id, graph, editor.settle);
  const issues = useMemo(() => validateGraph(graph), [graph]);
  const blocked = issues.filter((i) => i.level === "error").length;
  // A test result only counts for the settings it was run with.
  const states = useMemo(() => {
    const tested = graph.nodes.filter((n) => tests[n.id]?.config === n.config);
    return Object.fromEntries(tested.map((n): [string, NodeState] => [n.id, tests[n.id]!.ok ? "success" : "error"]));
  }, [graph.nodes, tests]);
  // Undo can remove something that is still selected.
  const selection = useMemo<Selection>(() => ({
    nodes: picked.nodes.filter((n) => graph.nodes.some((g) => g.id === n)),
    edges: picked.edges.filter((e) => graph.edges.some((g) => g.id === e)),
  }), [picked, graph]);
  const node = selection.nodes.length === 1 ? graph.nodes.find((n) => n.id === selection.nodes[0]) : undefined;

  const open = (nodeId: string) => { setPicked({ nodes: [nodeId], edges: [] }); setPanel("settings"); };
  const showAll = () => requestAnimationFrame(() => void flow.fitView(FIT));
  const close = (isOpen: boolean) => { if (!isOpen) setPanel(null); };

  function add(type: string) {
    const added = addNode(graph, type, node?.id);
    change(() => added.graph);
    open(added.id);
    showAll();
  }
  function copy() {
    const copied = duplicate(graph, selection.nodes);
    if (copied.ids.length === 0) return;
    change(() => copied.graph);
    setPicked({ nodes: copied.ids, edges: [] });
  }
  function remove() {
    if (selection.nodes.length + selection.edges.length === 0) return;
    change((g) => removeItems(g, selection.nodes, selection.edges));
    setPicked(NONE);
    if (panel === "settings") setPanel(null);
  }
  const library = () => setPanel("library");
  useShortcuts({ undo: editor.undo, redo: editor.redo, save: editor.save, duplicate: copy, remove, add: library });

  return (
    <div className="flex h-dvh flex-col">
      <Toolbar
        id={id} name={graph.name} status={editor.status} canUndo={editor.canUndo} canRedo={editor.canRedo}
        hasSelection={selection.nodes.length + selection.edges.length > 0} problems={blocked}
        onRename={(name) => change((g) => ({ ...g, name }))} onSave={editor.save} onUndo={editor.undo} onRedo={editor.redo}
        onAdd={library} onDuplicate={copy} onDelete={remove} onTidy={() => { change(tidy); showAll(); }} onCheck={() => setPanel(blocked ? "check" : "publish")} onTest={() => setPanel("test")}
      />
      <RunBar test={test} />
      {editor.status === "conflict" && (
        <div role="alert" className="flex flex-wrap items-center gap-3 border-b bg-warning/[0.06] px-4 py-3 text-sm">
          <p className="flex-1">This automation was changed somewhere else, so your latest edits are not saved. Load the newest version to continue.</p>
          <Button size="sm" variant="outline" onClick={() => window.location.reload()}>Load newest version</Button>
        </div>
      )}
      <div className="flex min-h-0 flex-1">
        <Canvas graph={graph} issues={issues} states={{ ...states, ...test.states }} selection={selection} onSelect={setPicked} onOpen={open} onChange={change} />
        <PanelHost inline title="Step settings" open={panel === "settings" && !!node} onOpenChange={close}>
          {node && (
            <StepPanel key={`${node.id}:${node.type}`} graph={graph} node={node} issues={issues} connections={connections} onChange={change} onDuplicate={copy} onDelete={remove} test={test}
              onTested={(ok) => setTests((all) => ({ ...all, [node.id]: { config: node.config, ok } }))} />
          )}
        </PanelHost>
      </div>
      <PanelHost title="Add a step" open={panel === "library"} onOpenChange={close}>
        <div className="space-y-4 overflow-y-auto p-4 pt-12"><NodeDrawerList options={STEP_OPTIONS} onPick={add} /></div>
      </PanelHost>
      <RunModal graph={graph} test={test} open={panel === "test"} onOpenChange={close} />
      <PublishModal id={id} graph={graph} issues={issues} open={panel === "publish"} onOpenChange={close} settle={editor.settle} savedRevision={editor.savedRevision} />
      <CheckModal open={panel === "check"} issues={issues} onOpenChange={close} onShow={open} nameOf={(n) => { const found = graph.nodes.find((g) => g.id === n); return found ? nameOf(found) : "Step"; }} />
    </div>
  );
}
