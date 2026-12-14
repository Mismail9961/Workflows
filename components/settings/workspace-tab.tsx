"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Modal, ModalClose, ModalContent, ModalTrigger } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";

const NAME = "Acme Operations";

/** TODO(step 3): rename and delete on the server. Deleting needs the workspace name typed to confirm. */
export function WorkspaceTab() {
  const toast = useToast();
  const [typed, setTyped] = useState("");
  return (
    <div className="max-w-md space-y-8">
      <form onSubmit={(e) => { e.preventDefault(); toast({ title: "Workspace saved", status: "success" }); }} className="space-y-4">
        <FormField label="Workspace name"><Input defaultValue={NAME} /></FormField>
        <Button type="submit">Save changes</Button>
      </form>
      <Card className="space-y-3 border-danger/40"><CardTitle>Delete workspace</CardTitle><CardDescription>Removes every automation, run and connection. This cannot be undone.</CardDescription>
        <Modal>
          <ModalTrigger asChild><Button variant="danger">Delete workspace</Button></ModalTrigger>
          <ModalContent title="Delete this workspace?" description={`Type “${NAME}” to confirm.`}
            footer={<><ModalClose asChild><Button variant="outline">Cancel</Button></ModalClose><ModalClose asChild><Button variant="danger" disabled={typed !== NAME} onClick={() => toast({ title: "Preview only: nothing was deleted", status: "info" })}>Delete forever</Button></ModalClose></>}>
            <FormField label="Workspace name"><Input value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" /></FormField>
          </ModalContent>
        </Modal></Card>
    </div>
  );
}
