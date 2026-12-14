"use client";

import { ArrowLeft, Check, History, Plus, Redo2, Undo2 } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";

type ToolbarProps = { onAdd: () => void; onVersions: () => void; onPublish: () => void; saved: boolean };

export function Toolbar({ onAdd, onVersions, onPublish, saved }: ToolbarProps) {
  return (
    <header className="flex h-topbar shrink-0 items-center gap-2 border-b bg-background px-2 md:px-4">
      <IconButton label="Back to automation" asChild><Link href="/automations/demo"><ArrowLeft /></Link></IconButton>
      <div className="min-w-0 flex-1">
        <h1 className="truncate text-sm font-medium">Weekly order summary</h1>
        <p className="flex items-center gap-1 text-xs text-muted-foreground" role="status">
          {saved ? <><Check className="size-3" aria-hidden /> Saved</> : "Saving…"}<span aria-hidden>·</span><Badge className="px-1.5 py-0">Draft</Badge>
        </p>
      </div>
      <IconButton label="Undo" disabled className="hidden md:inline-flex"><Undo2 /></IconButton>
      <IconButton label="Redo" disabled className="hidden md:inline-flex"><Redo2 /></IconButton>
      <IconButton label="Add a step (/)" onClick={onAdd}><Plus /></IconButton>
      <IconButton label="Version history" onClick={onVersions}><History /></IconButton>
      <Button onClick={onPublish}>Publish</Button>
    </header>
  );
}
