"use client";

import { goBackToVersion } from "@/app/actions/publishing";
import { ConfirmButton } from "@/components/runs/confirm-button";
import { Badge } from "@/components/ui/badge";

/** `when` is already text. */
export type VersionItem = { id: string; version: number; by: string; when: string; steps: number; current: boolean };

export function VersionList({ automationId, versions, isLive, canGoBack }: { automationId: string; versions: VersionItem[]; isLive: boolean; canGoBack: boolean }) {
  if (versions.length === 0) return <p className="text-sm text-muted-foreground">No published versions yet. Each time you publish from the editor, that version is kept here.</p>;
  return (
    <ul className="divide-y rounded-lg border">
      {versions.map((v) => (
        <li key={v.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 p-4">
          <div className="min-w-0 flex-1 basis-44"><p className="text-sm font-medium">Version {v.version}</p><p className="text-sm text-muted-foreground">Published {v.when} by {v.by} · {v.steps} {v.steps === 1 ? "step" : "steps"}</p></div>
          {v.current && <Badge status={isLive ? "success" : "waiting"}>{isLive ? "Live" : "Paused"}</Badge>}
          {!v.current && canGoBack && (
            <ConfirmButton trigger="Use this version" title={`Go back to version ${v.version}?`} confirm={`Use version ${v.version}`} description="It becomes live at once. Runs that already started finish with their own version." onConfirm={() => goBackToVersion(automationId, v.id)}>
              <p className="text-sm">Your draft and the other versions are kept as they are.</p>
            </ConfirmButton>
          )}
        </li>
      ))}
    </ul>
  );
}
