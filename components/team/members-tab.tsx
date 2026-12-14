"use client";

import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Modal, ModalClose, ModalContent, ModalTrigger } from "@/components/ui/modal";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/components/ui/toast";
import { MEMBERS, ROLES } from "./sample-data";

/** TODO(step 3): save role changes on the server; the last Owner cannot be changed or removed. */
export function MembersTab() {
  const toast = useToast();
  return (
    <ul className="divide-y rounded-lg border">
      {MEMBERS.map((m) => (
        <li key={m.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 p-4">
          <Avatar name={m.name} />
          <div className="min-w-0 flex-1 basis-44"><p className="truncate text-sm font-medium">{m.name}</p><p className="truncate text-sm text-muted-foreground">{m.email}</p></div>
          <Select defaultValue={m.role} disabled={m.role === "Owner"} onValueChange={(v) => toast({ title: `${m.name} is now ${v}`, status: "success" })}>
            <SelectTrigger aria-label={`Role for ${m.name}`} className="w-36"><SelectValue /></SelectTrigger>
            <SelectContent>{ROLES.filter((r) => r !== "Owner").map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}<SelectItem value="Owner" disabled>Owner</SelectItem></SelectContent>
          </Select>
          {m.role !== "Owner" && (
            <Modal>
              <ModalTrigger asChild><Button variant="ghost" size="sm" aria-label={`Remove ${m.name}`}>Remove</Button></ModalTrigger>
              <ModalContent title={`Remove ${m.name}?`} description="They lose access right away. Their past work stays."
                footer={<><ModalClose asChild><Button variant="outline">Cancel</Button></ModalClose><ModalClose asChild><Button variant="danger" onClick={() => toast({ title: `${m.name} removed`, status: "warning" })}>Remove</Button></ModalClose></>}><span className="sr-only">Confirm</span></ModalContent>
            </Modal>
          )}
        </li>
      ))}
    </ul>
  );
}
