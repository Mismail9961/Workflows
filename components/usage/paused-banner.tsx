"use client";

import { PauseCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal, ModalClose, ModalContent, ModalTrigger } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import { AmountDialog } from "./budget-modals";

/** Shown when the workspace budget is used up. Nothing resumes until a person says so. */
export function PausedBanner() {
  const toast = useToast();
  return (
    <div role="alert" className="flex flex-col gap-3 rounded-lg border border-danger/40 p-4 sm:flex-row sm:items-center">
      <PauseCircle className="size-5 shrink-0 text-danger" aria-hidden />
      <div className="flex-1"><p className="font-medium">Automations are paused</p><p className="text-sm text-muted-foreground">You used the whole $100 budget. Add credit or raise the limit, then resume.</p></div>
      <div className="flex gap-2">
        <AmountDialog trigger="Add credit" title="Add credit" description="This is a preview. No real payment is taken." field="Amount ($)" action="Add credit" done="Credit added (preview)" />
        <Modal>
          <ModalTrigger asChild><Button size="sm">Resume</Button></ModalTrigger>
          <ModalContent title="Resume all automations?" description="Live automations start running again and may send real messages."
            footer={<><ModalClose asChild><Button variant="outline">Stay paused</Button></ModalClose><ModalClose asChild><Button onClick={() => toast({ title: "Automations resumed", status: "success" })}>Resume</Button></ModalClose></>}><span className="sr-only">Confirm</span></ModalContent>
        </Modal>
      </div>
    </div>
  );
}
