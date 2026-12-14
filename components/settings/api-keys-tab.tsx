"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Modal, ModalClose, ModalContent, ModalTrigger } from "@/components/ui/modal";
import { KeyRound } from "lucide-react";

/** TODO (after the MVP list): real API keys. A key is shown once, then only its last 4 characters. */
export function ApiKeysTab() {
  const [created, setCreated] = useState(false);
  return (
    <div className="space-y-4">
      <Modal onOpenChange={() => setCreated(false)}>
        <ModalTrigger asChild><Button>Create API key</Button></ModalTrigger>
        <ModalContent title="Create an API key" description="Use it to start automations from your own systems."
          footer={created ? <ModalClose asChild><Button>Done</Button></ModalClose> : <><ModalClose asChild><Button variant="outline">Cancel</Button></ModalClose><Button onClick={() => setCreated(true)}>Create key</Button></>}>
          {created ? (
            <div className="space-y-2"><p role="status" className="text-sm">Copy it now. You will not see it again.</p><Input readOnly aria-label="New API key" value="ak_preview_••••••••••••" className="font-mono" /></div>
          ) : <FormField label="Name"><Input placeholder="Billing system" /></FormField>}
        </ModalContent>
      </Modal>
      <EmptyState icon={KeyRound} title="No API keys yet" description="Create a key to start automations from your own systems." />
    </div>
  );
}
