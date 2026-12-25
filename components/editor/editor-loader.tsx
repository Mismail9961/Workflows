"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { loadDraft } from "@/app/actions/automations";
import { ErrorState } from "@/components/ui/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import type { Graph } from "@/lib/workflow/graph";
import type { ConnectionOption } from "./node-form";

const Loading = () => (
  <div role="status" aria-label="Loading editor" className="flex h-dvh flex-col">
    <Skeleton className="h-topbar rounded-none" /><Skeleton className="m-4 flex-1" />
  </div>
);

// The editor is loaded on demand so the rest of the app stays light.
const EditorShell = dynamic(() => import("./editor-shell"), { ssr: false, loading: Loading });

/** Fetches the draft itself, because the browser's Back button can bring back an old copy of the page. */
export function EditorLoader({ id }: { id: string }) {
  const [draft, setDraft] = useState<{ graph: Graph; revision: number; connections: ConnectionOption[] } | "error">();
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let current = true;
    loadDraft(id).then((d) => { if (current) setDraft(d ?? "error"); }, () => { if (current) setDraft("error"); });
    return () => { current = false; };
  }, [id, attempt]);
  if (!draft) return <Loading />;
  if (draft === "error") return <div className="p-6"><ErrorState onRetry={() => { setDraft(undefined); setAttempt(attempt + 1); }} /></div>;
  return <EditorShell id={id} draft={draft} connections={draft.connections} />;
}
