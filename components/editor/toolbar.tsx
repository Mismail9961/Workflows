"use client";

import { AlignHorizontalDistributeCenter, ArrowLeft, Copy, Plus, Redo2, Trash2, Undo2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import type { SaveStatus } from "@/lib/workflow/autosave";

type ToolbarProps = {
  id: string; name: string; status: SaveStatus; canUndo: boolean; canRedo: boolean; hasSelection: boolean; problems: number;
  onRename: (name: string) => void; onSave: () => void; onUndo: () => void; onRedo: () => void;
  onAdd: () => void; onDuplicate: () => void; onDelete: () => void; onTidy: () => void; onTest: () => void; onCheck: () => void;
};

const STATUS: Record<SaveStatus, string> = { saved: "Saved", unsaved: "Saving…", saving: "Saving…", error: "Not saved", conflict: "Not saved" };

export function Toolbar(props: ToolbarProps) {
  const { id, name, status, problems } = props;
  return (
    <header className="flex min-h-topbar shrink-0 flex-wrap items-center gap-x-1 border-b bg-background px-2 md:px-4">
      <IconButton label="Back to automation" asChild><Link href={`/automations/${id}`}><ArrowLeft /></Link></IconButton>
      <div className="min-w-32 flex-1 py-1">
        <NameInput key={name} name={name} onRename={props.onRename} />
        <p className="px-1 text-xs text-muted-foreground" role="status">
          {STATUS[status]} · Draft
          {status === "error" && <button type="button" onClick={props.onSave} className="ml-2 font-medium text-foreground underline underline-offset-4">Try again</button>}
        </p>
      </div>
      <Button variant="outline" onClick={props.onTest} className="md:order-last md:ml-2">Test</Button>
      <Button onClick={props.onCheck} className="ml-1 md:order-last">{problems ? `${problems} to fix` : "Publish"}</Button>
      <div role="toolbar" aria-label="Editing" className="flex w-full items-center justify-between gap-1 md:w-auto">
        <IconButton label="Undo" disabled={!props.canUndo} onClick={props.onUndo}><Undo2 /></IconButton>
        <IconButton label="Redo" disabled={!props.canRedo} onClick={props.onRedo}><Redo2 /></IconButton>
        <IconButton label="Duplicate" disabled={!props.hasSelection} onClick={props.onDuplicate}><Copy /></IconButton>
        <IconButton label="Delete" disabled={!props.hasSelection} onClick={props.onDelete}><Trash2 /></IconButton>
        <IconButton label="Tidy up" onClick={props.onTidy}><AlignHorizontalDistributeCenter /></IconButton>
        <IconButton label="Add a step (/)" onClick={props.onAdd}><Plus /></IconButton>
      </div>
    </header>
  );
}

/** Applies the new name on Enter or when leaving the field; an empty one goes back to what it was. */
function NameInput({ name, onRename }: { name: string; onRename: (name: string) => void }) {
  const [value, setValue] = useState(name);
  function finish() {
    const next = value.trim();
    if (next && next !== name) onRename(next);
    else setValue(name);
  }
  return (
    <h1>
      <input aria-label="Automation name" value={value} maxLength={120} onChange={(e) => setValue(e.target.value)} onBlur={finish}
        onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }}
        className="w-full truncate rounded-sm bg-transparent px-1 text-sm font-medium hover:bg-muted" />
    </h1>
  );
}
