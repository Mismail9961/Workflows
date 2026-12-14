"use client";

import { Check, TriangleAlert, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal, ModalClose, ModalContent } from "@/components/ui/modal";
import { PUBLISH_CHECKS } from "./editor-data";

type PublishModalProps = { open: boolean; onOpenChange: (open: boolean) => void; onPublish: () => void };

const icon = { ok: <Check className="size-4 text-success" aria-label="Passed" />, warn: <TriangleAlert className="size-4 text-warning" aria-label="Recommended" />, blocked: <X className="size-4 text-danger" aria-label="Must fix" /> };

/** Publishing is blocked only by "blocked" items. Warnings are advice. */
export function PublishModal({ open, onOpenChange, onPublish }: PublishModalProps) {
  const blocked = PUBLISH_CHECKS.some((c) => (c.state as string) === "blocked");
  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent
        title="Publish version 3?"
        description="This turns on the Monday 9:00 trigger. Real emails and Slack posts will start."
        footer={<><ModalClose asChild><Button variant="outline">Keep editing</Button></ModalClose><ModalClose asChild><Button disabled={blocked} onClick={onPublish}>Publish and turn on</Button></ModalClose></>}
      >
        <ul className="space-y-3">
          {PUBLISH_CHECKS.map((c) => (
            <li key={c.label} className="flex gap-3 text-sm">
              <span className="mt-0.5">{icon[c.state]}</span>
              <span><span className="block">{c.label}</span>{c.hint && <span className="block text-muted-foreground">{c.hint}</span>}</span>
            </li>
          ))}
        </ul>
      </ModalContent>
    </Modal>
  );
}
