"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";

// The editor is loaded on demand so the rest of the app stays light.
const EditorShell = dynamic(() => import("./editor-shell"), {
  ssr: false,
  loading: () => (
    <div role="status" aria-label="Loading editor" className="flex h-dvh flex-col">
      <Skeleton className="h-topbar rounded-none" /><Skeleton className="m-4 flex-1" />
    </div>
  ),
});

export function EditorLoader() {
  return <EditorShell />;
}
