"use client";

import { useEffect, useState } from "react";
import type { NodeState } from "@/components/platform/node-card";
import { NodeDrawerList } from "@/components/platform/node-drawer";
import { VersionHistory } from "@/components/automations/version-history";
import { useToast } from "@/components/ui/toast";
import { findNode } from "@/lib/workflow/registry";
import { Canvas } from "./canvas";
import { NODES, STEP_OPTIONS, type EditorNode, type Mode } from "./editor-data";
import { PanelHost } from "./panel-host";
import { PublishModal } from "./publish-modal";
import { SettingsTestPanel } from "./settings-test-panel";
import { Toolbar } from "./toolbar";

type Panel = "settings" | "library" | "versions" | null;

/** Full-screen editor. Shortcuts: / adds a step, Cmd/Ctrl+S saves. TODO(step 5): Delete, Cmd/Ctrl+Z. */
export default function EditorShell() {
  const toast = useToast();
  const [nodes, setNodes] = useState(NODES);
  const [selected, setSelected] = useState<string | null>(null);
  const [panel, setPanel] = useState<Panel>(null);
  const [publishOpen, setPublishOpen] = useState(false);
  const [tested, setTested] = useState<Mode | null>(null);
  const [states, setStates] = useState<Record<string, NodeState>>({});

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && (e.target.closest("input, textarea, [contenteditable]") !== null);
      if (e.key === "/" && !typing) { e.preventDefault(); setPanel("library"); }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") { e.preventDefault(); toast({ title: "Saved", status: "success" }); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toast]);

  const node = nodes.find((n) => n.id === selected);
  const update = (changed: EditorNode) => setNodes((all) => all.map((n) => (n.id === changed.id ? changed : n)));
  // Preview: a new step joins the end of the row. TODO(step 5): place and connect it on the canvas.
  const add = (type: string) => {
    const definition = findNode(type, 1)!;
    const id = crypto.randomUUID();
    setNodes((all) => [...all, { id, type, title: definition.name, config: definition.defaults, side: true }]);
    setSelected(id);
    setPanel("settings");
  };
  const close = (open: boolean) => { if (!open) setPanel(null); };

  return (
    <div className="flex h-dvh flex-col">
      <Toolbar saved onAdd={() => setPanel("library")} onVersions={() => setPanel("versions")} onPublish={() => setPublishOpen(true)} />
      <div className="flex min-h-0 flex-1">
        <Canvas nodes={nodes} selected={selected} states={states} onAdd={() => setPanel("library")} onSelect={(id) => { setSelected(id); setPanel("settings"); }} />
        <PanelHost inline title="Step settings" open={panel === "settings" && !!node} onOpenChange={close}>
          {node && <SettingsTestPanel key={node.id} node={node} onChange={update} tested={tested} onTested={(m) => { setTested(m); setStates(Object.fromEntries(nodes.map((n) => [n.id, "success" as NodeState]))); }} />}
        </PanelHost>
      </div>
      <PanelHost title="Add a step" open={panel === "library"} onOpenChange={close}>
        <div className="space-y-4 overflow-y-auto p-4 pt-12"><NodeDrawerList options={STEP_OPTIONS} onPick={add} /></div>
      </PanelHost>
      <PanelHost title="Version history" open={panel === "versions"} onOpenChange={close}>
        <div className="overflow-y-auto p-4 pt-12"><VersionHistory /></div>
      </PanelHost>
      <PublishModal open={publishOpen} onOpenChange={setPublishOpen} onPublish={() => toast({ title: "Published", description: "Version 3 is live.", status: "success" })} />
    </div>
  );
}
