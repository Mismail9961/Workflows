"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { FormField } from "@/components/ui/form-field";
import { Modal, ModalClose, ModalContent } from "@/components/ui/modal";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/toast";
import { APPROVAL_DETAIL as D } from "./sample-data";

/** TODO(step 6): send the decision to the run. Both choices ask first because they cannot be undone. */
export function ApprovalDetail() {
  const toast = useToast();
  const router = useRouter();
  const [dialog, setDialog] = useState<"approve" | "reject" | null>(null);
  const done = (title: string) => { toast({ title, status: "success" }); router.push("/approvals"); };
  return (
    <div className="max-w-2xl space-y-6">
      <Card className="space-y-3"><CardTitle>If you approve, this will happen</CardTitle><ul className="list-disc space-y-1 pl-5 text-sm">{D.willDo.map((w) => <li key={w}>{w}</li>)}</ul></Card>
      <Card className="space-y-3"><CardTitle>The data involved</CardTitle><ul className="divide-y rounded-md border font-mono text-xs">{D.data.map((d) => <li key={d} className="px-3 py-2">{d}</li>)}</ul></Card>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button onClick={() => setDialog("approve")}>Approve</Button>
        <Button variant="outline" onClick={() => setDialog("reject")}>Reject</Button>
      </div>
      <Modal open={dialog !== null} onOpenChange={(o) => !o && setDialog(null)}>
        {dialog === "approve" && (
          <ModalContent title="Approve and continue?" description="The automation carries on and the actions above happen for real."
            footer={<><ModalClose asChild><Button variant="outline">Cancel</Button></ModalClose><ModalClose asChild><Button onClick={() => done("Approved. The run continues.")}>Approve</Button></ModalClose></>}><span className="sr-only">Confirm</span></ModalContent>
        )}
        {dialog === "reject" && (
          <ModalContent title="Reject this request?" description="The run stops here. Nothing above will happen."
            footer={<><ModalClose asChild><Button variant="outline">Cancel</Button></ModalClose><ModalClose asChild><Button variant="danger" onClick={() => done("Rejected. The run stopped.")}>Reject</Button></ModalClose></>}>
            <FormField label="Reason" optional hint="Shown to the person who built the automation."><Textarea /></FormField>
          </ModalContent>
        )}
      </Modal>
    </div>
  );
}
