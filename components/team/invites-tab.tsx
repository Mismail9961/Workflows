"use client";

import { useState, type FormEvent } from "react";
import { cancelInvite, inviteMember, resendInvite } from "@/app/actions/team";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { useAction } from "@/components/ui/use-action";
import { useToastAction } from "@/components/ui/use-toast-action";
import type { Role } from "@/lib/team/roles";
import { RoleSelect } from "./role-select";

/** `sent` is already text, such as "2 days ago". */
export type InviteRow = { id: string; email: string; roleKey: string; sent: string; expired: boolean };

export function InvitesTab({ invites, roles }: { invites: InviteRow[]; roles: Role[] }) {
  return (
    <div className="space-y-6">
      <InviteCard roles={roles} />
      <div className="space-y-2">
        <h2 className="text-sm font-medium">Waiting to join</h2>
        {invites.length === 0 && <p className="rounded-lg border p-4 text-sm text-muted-foreground">No one is waiting. Invite a teammate above.</p>}
        {invites.length > 0 && <ul className="divide-y rounded-lg border">{invites.map((i) => <Row key={i.id} invite={i} role={roles.find((r) => r.key === i.roleKey)?.name ?? i.roleKey} />)}</ul>}
      </div>
    </div>
  );
}

function InviteCard({ roles }: { roles: Role[] }) {
  const toast = useToast();
  const { pending, result, run } = useAction();
  const [role, setRole] = useState("builder");
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    data.set("role", role);
    run(() => inviteMember(data), (r) => {
      if (r.error) return;
      form.reset();
      toast({ title: r.notice ?? "Invitation sent", status: "success" });
    });
  }
  return (
    <Card>
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <FormField label="Email" error={result.errors?.email ?? result.error} className="flex-1"><Input name="email" type="email" autoComplete="off" /></FormField>
        <div className="space-y-1.5"><span className="block text-sm font-medium">Role</span><RoleSelect roles={roles} value={role} onValueChange={setRole} label="Role" /></div>
        <Button type="submit" loading={pending} className="sm:mt-[1.625rem]">Send invite</Button>
      </form>
    </Card>
  );
}

function Row({ invite: i, role }: { invite: InviteRow; role: string }) {
  const { pending, run } = useToastAction();
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-2 p-4">
      <div className="min-w-0 flex-1 basis-44"><p className="truncate text-sm">{i.email}</p><p className="text-sm text-muted-foreground">{i.expired ? "Expired. Resend to give them a new link." : `Sent ${i.sent}`}</p></div>
      <Badge status={i.expired ? "warning" : "waiting"}>{role}</Badge>
      <Button variant="ghost" size="sm" disabled={pending} aria-label={`Resend to ${i.email}`} onClick={() => run(() => resendInvite(i.id), "Invitation resent")}>Resend</Button>
      <Button variant="ghost" size="sm" disabled={pending} aria-label={`Cancel invitation for ${i.email}`} onClick={() => run(() => cancelInvite(i.id), "Invitation cancelled")}>Cancel</Button>
    </li>
  );
}
