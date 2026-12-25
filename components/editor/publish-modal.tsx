"use client";

import { CircleCheckBig } from "lucide-react";
import Link from "next/link";
import { publishAutomation } from "@/app/actions/publishing";
import { Button } from "@/components/ui/button";
import { Modal, ModalClose, ModalContent } from "@/components/ui/modal";
import { useAction } from "@/components/ui/use-action";
import { realActions, startKind, type StartKind } from "@/lib/workflow/effects";
import type { Graph } from "@/lib/workflow/graph";
import type { Issue } from "@/lib/workflow/validate";

type PublishModalProps = { id: string; graph: Graph; issues: Issue[]; open: boolean; onOpenChange: (open: boolean) => void; settle: () => Promise<boolean>; savedRevision: () => number };

const STARTS: Record<StartKind, string> = {
  manual: "It runs when someone presses Run now.", schedule: "It runs by itself at the times you set.", webhook: "It runs each time another app sends data to its address. You get the address after publishing.",
};
const NEXT: Record<StartKind, string> = {
  manual: "Open the automation to run it.", schedule: "Open the automation to see when it runs next.", webhook: "Open the automation to copy its web address.",
};

/** Says what will happen for real before making the draft live. */
export function PublishModal({ id, graph, issues, open, onOpenChange, settle, savedRevision }: PublishModalProps) {
  const { pending, result, setResult, run } = useAction();
  const actions = realActions(graph);
  const warnings = issues.filter((i) => i.level === "warning");
  const start = startKind(graph);
  const publish = () => run(async () => ((await settle()) ? publishAutomation(id, savedRevision()) : { error: "Your latest changes are not saved yet. Save them first." }));
  const change = (isOpen: boolean) => { onOpenChange(isOpen); if (!isOpen) setResult({}); };

  if (result.notice) {
    return (
      <Modal open={open} onOpenChange={change}>
        <ModalContent title={result.notice} description="Later edits stay in your draft until you publish again."
          footer={<><ModalClose asChild><Button variant="outline">Keep editing</Button></ModalClose><Button asChild><Link href={`/automations/${id}`}>Open automation</Link></Button></>}>
          <p role="status" className="flex items-center gap-2 text-sm"><CircleCheckBig className="size-4 shrink-0 text-success" aria-hidden />{NEXT[start]}</p>
        </ModalContent>
      </Modal>
    );
  }
  return (
    <Modal open={open} onOpenChange={change}>
      <ModalContent title="Publish this automation?" description={STARTS[start]}
        footer={<><ModalClose asChild><Button variant="outline">Keep editing</Button></ModalClose><Button loading={pending} onClick={publish}>Publish</Button></>}>
        <div className="space-y-4 text-sm">
          <p className="font-medium">{actions.length ? "Each run does this for real:" : "It changes nothing outside this app."}</p>
          {actions.length > 0 && <ul className="list-disc space-y-1 break-words pl-5">{actions.map((a) => <li key={a.id}>{a.text}</li>)}</ul>}
          {warnings.length > 0 && <ul className="space-y-1 text-warning">{warnings.map((w, i) => <li key={i}>{w.message}</li>)}</ul>}
          {result.error && <p role="alert" className="text-danger">{result.error}</p>}
        </div>
      </ModalContent>
    </Modal>
  );
}
