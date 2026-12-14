"use client";

import { useState } from "react";
import { DiffViewer } from "@/components/platform/diff-viewer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Modal, ModalClose, ModalContent } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import { VERSIONS } from "./sample-data";

const DIFF = [
  { kind: "same", text: "trigger: every Monday 09:00" },
  { kind: "remove", text: "slack.channel: #general" },
  { kind: "add", text: "slack.channel: #ops" },
  { kind: "add", text: "email.to: me@company.com" },
] as const;

type Dialog = { kind: "compare" | "rollback"; id: string } | null;

/** TODO(step 9): real versions. Published versions are never edited; rollback makes a new draft. */
export function VersionHistory() {
  const [dialog, setDialog] = useState<Dialog>(null);
  const toast = useToast();
  const version = VERSIONS.find((v) => v.id === dialog?.id);
  return (
    <>
      <ul className="divide-y rounded-lg border">
        {VERSIONS.map((v) => (
          <li key={v.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 p-4">
            <div className="min-w-0 flex-1 basis-40">
              <p className="font-medium">{v.label}</p>
              <p className="text-sm text-muted-foreground">{v.note} · {v.when}</p>
            </div>
            {v.state === "live" && <Badge status="success">Live</Badge>}
            {v.state === "draft" && <Badge>Draft</Badge>}
            <Button variant="outline" size="sm" onClick={() => setDialog({ kind: "compare", id: v.id })}>Compare</Button>
            {v.state === "old" && <Button variant="outline" size="sm" onClick={() => setDialog({ kind: "rollback", id: v.id })}>Roll back</Button>}
          </li>
        ))}
      </ul>
      <Modal open={dialog !== null} onOpenChange={(o) => !o && setDialog(null)}>
        {dialog?.kind === "compare" && (
          <ModalContent title={`${version?.label} compared with live`} description="Lines starting with + are added, − are removed.">
            <DiffViewer lines={[...DIFF]} />
          </ModalContent>
        )}
        {dialog?.kind === "rollback" && (
          <ModalContent
            title={`Roll back to ${version?.label}?`}
            description="This creates a new draft from that version. The live version keeps running until you publish."
            footer={<><ModalClose asChild><Button variant="outline">Cancel</Button></ModalClose><ModalClose asChild><Button onClick={() => toast({ title: "Draft created", description: `Based on ${version?.label}.`, status: "success" })}>Create draft</Button></ModalClose></>}
          ><span className="sr-only">Confirm rollback</span></ModalContent>
        )}
      </Modal>
    </>
  );
}
