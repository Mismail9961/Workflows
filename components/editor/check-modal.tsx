"use client";

import { CircleCheckBig, TriangleAlert, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal, ModalClose, ModalContent } from "@/components/ui/modal";
import type { Issue } from "@/lib/workflow/validate";

type CheckModalProps = { open: boolean; issues: Issue[]; onOpenChange: (open: boolean) => void; onShow: (nodeId: string) => void; nameOf: (nodeId: string) => string };

/** What is left to do before publishing. TODO(step 9): the publish button itself. */
export function CheckModal({ open, issues, onOpenChange, onShow, nameOf }: CheckModalProps) {
  const ready = !issues.some((i) => i.level === "error");
  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent
        title={ready ? "Ready to publish" : "Before you can publish"}
        description={ready ? "Every step is set up. Publishing itself is not available yet; your draft is saved." : "Fix these first. Your draft is saved."}
        footer={<ModalClose asChild><Button variant="outline">Keep editing</Button></ModalClose>}
      >
        {issues.length === 0 && <p className="flex items-center gap-2 text-sm"><CircleCheckBig className="size-4 text-success" aria-hidden />No problems found.</p>}
        <ul className="space-y-3">
          {issues.map((issue, i) => (
            <li key={i} className="flex items-start gap-3 text-sm">
              {issue.level === "error" ? <X className="mt-0.5 size-4 shrink-0 text-danger" aria-label="Must fix" /> : <TriangleAlert className="mt-0.5 size-4 shrink-0 text-warning" aria-label="Advice" />}
              <span className="flex-1">{issue.nodeId && <span className="block font-medium">{nameOf(issue.nodeId)}</span>}{issue.message}</span>
              {issue.nodeId && <Button variant="outline" size="sm" onClick={() => onShow(issue.nodeId!)} aria-label={`Show ${nameOf(issue.nodeId)}`}>Show</Button>}
            </li>
          ))}
        </ul>
      </ModalContent>
    </Modal>
  );
}
