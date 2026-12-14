"use client";

import { Sparkles } from "lucide-react";
import { useState } from "react";
import { DiffViewer } from "@/components/platform/diff-viewer";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Modal, ModalClose, ModalContent } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import { FIX_LINES } from "./sample-data";

/** TODO(step 10): suggestions come from redacted diagnostics. Nothing changes until you approve. */
export function AiFixCard() {
  const toast = useToast();
  const [dismissed, setDismissed] = useState(false);
  const [open, setOpen] = useState(false);
  if (dismissed) return <p className="text-sm text-muted-foreground">Suggestion dismissed.</p>;
  return (
    <Card className="space-y-4">
      <div className="flex items-start gap-3">
        <Sparkles className="mt-1 size-5 shrink-0" aria-hidden />
        <div><CardTitle>Suggested fix</CardTitle><CardDescription>The accounting service needs a currency. Adding “USD” to the request should fix it. This came from the error message only, never your passwords or keys.</CardDescription></div>
      </div>
      <DiffViewer lines={[...FIX_LINES]} label="Suggested change to Send to accounting" />
      <div className="flex flex-col gap-2 sm:flex-row">
        <Button onClick={() => setOpen(true)}>Review and apply</Button>
        <Button variant="ghost" onClick={() => setDismissed(true)}>Dismiss</Button>
      </div>
      <Modal open={open} onOpenChange={setOpen}>
        <ModalContent
          title="Apply this fix?"
          description="This creates a new draft with the change. Your live version is not touched until you publish."
          footer={<><ModalClose asChild><Button variant="outline">Cancel</Button></ModalClose><ModalClose asChild><Button onClick={() => { setDismissed(true); toast({ title: "Draft created", description: "Open the editor to test and publish it.", status: "success" }); }}>Create draft</Button></ModalClose></>}
        ><DiffViewer lines={[...FIX_LINES]} /></ModalContent>
      </Modal>
    </Card>
  );
}
