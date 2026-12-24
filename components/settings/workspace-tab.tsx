"use client";

import { useState, type FormEvent } from "react";
import { removeWorkspace, saveWorkspace } from "@/app/actions/settings";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Modal, ModalClose, ModalContent, ModalTrigger } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import { useAction } from "@/components/ui/use-action";

export function WorkspaceTab({ name }: { name: string }) {
  const toast = useToast();
  const save = useAction();
  const remove = useAction();
  const [typed, setTyped] = useState("");
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    save.run(() => saveWorkspace(data), (r) => { if (r.notice) toast({ title: r.notice, status: "success" }); });
  }
  return (
    <div className="max-w-md space-y-8">
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <FormField label="Workspace name" error={save.result.errors?.name ?? save.result.error}><Input name="name" defaultValue={name} maxLength={80} /></FormField>
        <Button type="submit" loading={save.pending}>Save changes</Button>
      </form>
      <Card className="space-y-3 border-danger/40">
        <CardTitle>Delete workspace</CardTitle>
        <CardDescription>Removes every automation, run and connection for everyone in it. This cannot be undone.</CardDescription>
        <Modal>
          <ModalTrigger asChild><Button variant="danger">Delete workspace</Button></ModalTrigger>
          <ModalContent title="Delete this workspace?" description={`Type “${name}” to confirm.`}
            footer={<><ModalClose asChild><Button variant="outline">Cancel</Button></ModalClose><Button variant="danger" loading={remove.pending} disabled={typed !== name} onClick={() => remove.run(() => removeWorkspace(typed))}>Delete forever</Button></>}>
            <FormField label="Workspace name" error={remove.result.error}><Input value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" /></FormField>
          </ModalContent>
        </Modal>
      </Card>
    </div>
  );
}
