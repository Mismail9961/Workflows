"use client";

import { changeMemberRole, removeTeamMember } from "@/app/actions/team";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Modal, ModalClose, ModalContent, ModalTrigger } from "@/components/ui/modal";
import { useToastAction } from "@/components/ui/use-toast-action";
import type { Role } from "@/lib/team/roles";
import type { TeamMember } from "@/lib/team/members";
import { RoleSelect } from "./role-select";

type MembersTabProps = { members: TeamMember[]; roles: Role[]; canManage: boolean };

export function MembersTab({ members, roles, canManage }: MembersTabProps) {
  return (
    <ul className="divide-y rounded-lg border">
      {members.map((m) => <MemberRow key={m.id} member={m} roles={roles} canManage={canManage} />)}
    </ul>
  );
}

function MemberRow({ member: m, roles, canManage }: { member: TeamMember; roles: Role[]; canManage: boolean }) {
  const { pending, run } = useToastAction();
  const roleName = (key: string) => roles.find((r) => r.key === key)?.name ?? key;
  const editable = canManage && m.roleKey !== "owner" && !m.isYou;
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-3 p-4">
      <Avatar name={m.name} />
      <div className="min-w-0 flex-1 basis-44">
        <p className="truncate text-sm font-medium">{m.name}{m.isYou && <span className="font-normal text-muted-foreground"> (you)</span>}</p>
        <p className="truncate text-sm text-muted-foreground">{m.email}</p>
      </div>
      {!editable && <Badge>{roleName(m.roleKey)}</Badge>}
      {editable && (
        <>
          <RoleSelect roles={roles} value={m.roleKey} disabled={pending} label={`Role for ${m.name}`}
            onValueChange={(role) => run(() => changeMemberRole(m.id, role), `${m.name} is now ${roleName(role)}`)} />
          <Modal>
            <ModalTrigger asChild><Button variant="ghost" size="sm" disabled={pending} aria-label={`Remove ${m.name}`}>Remove</Button></ModalTrigger>
            <ModalContent title={`Remove ${m.name}?`} description="They lose access right away. Their past work stays."
              footer={<><ModalClose asChild><Button variant="outline">Cancel</Button></ModalClose><ModalClose asChild><Button variant="danger" onClick={() => run(() => removeTeamMember(m.id), `${m.name} removed`)}>Remove</Button></ModalClose></>}>
              <span className="sr-only">Confirm</span>
            </ModalContent>
          </Modal>
        </>
      )}
    </li>
  );
}
