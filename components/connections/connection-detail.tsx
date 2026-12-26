"use client";

import Link from "next/link";
import { useState } from "react";
import { connectAccount, removeAccount, testAccount } from "@/app/actions/connections";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { Modal, ModalClose, ModalContent } from "@/components/ui/modal";
import { useToastAction } from "@/components/ui/use-toast-action";
import type { ConnectionDetails } from "@/lib/connections/store";
import { KeyForm } from "./key-form";

type ConnectionDetailProps = {
  connection: Omit<ConnectionDetails, "lastTestedAt">; tested: string | null; justConnected: boolean; canConnect: boolean; canRemove: boolean;
};

export function ConnectionDetail({ connection: c, tested, justConnected, canConnect, canRemove }: ConnectionDetailProps) {
  const test = useToastAction();
  const reconnect = useToastAction();
  const remove = useToastAction();
  const [open, setOpen] = useState<"remove" | "key" | null>(null);
  const broken = c.status === "needs_reconnect";
  const isKey = c.connector === "http";
  const close = (isOpen: boolean) => { if (!isOpen) setOpen(null); };
  return (
    <div className="max-w-2xl space-y-6">
      {justConnected && !broken && <p role="status" className="rounded-lg border p-4 text-sm"><span className="font-medium text-success">Connected.</span> You can now choose this account in your steps.</p>}
      <Card className="space-y-4">
        <div className="flex flex-wrap items-center gap-3"><CardTitle className="break-all">{c.account ?? c.name}</CardTitle><Badge status={broken ? "danger" : "success"}>{broken ? "Needs reconnecting" : "Connected"}</Badge></div>
        {broken && <p role="alert" className="text-sm text-danger">Access has ended. Steps that use this account fail until you reconnect it.</p>}
        {isKey && c.settings.host && <p className="text-sm text-muted-foreground">The key is only sent to {c.settings.host}, in the {c.settings.header} header.</p>}
        {tested && <p className="text-sm text-muted-foreground">Last worked in a test {tested}.</p>}
        {(canConnect || canRemove) && (
          <div className="flex flex-col gap-2 sm:flex-row">
            {canConnect && <Button variant="outline" loading={test.pending} onClick={() => test.run(() => testAccount(c.id), "Test passed")}>Test connection</Button>}
            {canConnect && <Button variant={broken ? "primary" : "outline"} loading={reconnect.pending} onClick={() => (isKey ? setOpen("key") : reconnect.run(() => connectAccount(c.connector, c.id), "Reconnecting"))}>{isKey ? "Replace key" : "Reconnect"}</Button>}
            {canRemove && <Button variant="ghost" onClick={() => setOpen("remove")}>Remove</Button>}
          </div>
        )}
      </Card>
      <Card className="space-y-3">
        <CardTitle>Used by</CardTitle>
        {c.usedBy.length > 0 && <ul className="list-disc pl-5 text-sm">{c.usedBy.map((u) => <li key={u.id}><Link href={`/automations/${u.id}`} className="underline underline-offset-4">{u.name}</Link></li>)}</ul>}
        {c.usedBy.length === 0 && <p className="text-sm text-muted-foreground">No automations use this yet. Choose it in a step to use it.</p>}
      </Card>
      <Modal open={open === "key"} onOpenChange={close}>
        <ModalContent title="Replace the key" description="Steps that use this account keep working with the new key."><KeyForm connectionId={c.id} name={c.name} settings={c.settings} /></ModalContent>
      </Modal>
      <Modal open={open === "remove"} onOpenChange={close}>
        <ModalContent
          title={`Remove ${c.account ?? c.name}?`}
          description={`${c.usedBy.length ? `These will stop working: ${c.usedBy.map((u) => u.name).join(", ")}.` : "No automations use it."} ${isKey ? "The stored key is deleted." : "The stored access is deleted and ended at the other service, including in other workspaces that use the same account."}`}
          footer={<><ModalClose asChild><Button variant="outline">Keep it</Button></ModalClose><Button variant="danger" loading={remove.pending} onClick={() => remove.run(() => removeAccount(c.id), "Removed")}>Remove</Button></>}
        ><span className="sr-only">This cannot be undone.</span></ModalContent>
      </Modal>
    </div>
  );
}
