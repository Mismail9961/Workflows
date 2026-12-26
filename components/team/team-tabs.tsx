"use client";

import { PermissionMatrix } from "@/components/platform/permission-matrix";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { TeamMember } from "@/lib/team/members";
import type { MatrixRow, Role } from "@/lib/team/roles";
import { InvitesTab, type InviteRow } from "./invites-tab";
import { MembersTab } from "./members-tab";

type TeamTabsProps = { members: TeamMember[]; invites: InviteRow[]; roles: Role[]; matrix: MatrixRow[]; canManage: boolean };

export function TeamTabs({ members, invites, roles, matrix, canManage }: TeamTabsProps) {
  return (
    <Tabs defaultValue="members" className="space-y-6">
      <TabsList>
        <TabsTrigger value="members">Members</TabsTrigger>
        {canManage && <TabsTrigger value="invites">Invites</TabsTrigger>}
        <TabsTrigger value="roles">Roles</TabsTrigger>
      </TabsList>
      <TabsContent value="members"><MembersTab members={members} roles={roles} canManage={canManage} /></TabsContent>
      {canManage && <TabsContent value="invites"><InvitesTab invites={invites} roles={roles} /></TabsContent>}
      <TabsContent value="roles" className="space-y-3">
        <p className="text-sm text-muted-foreground">What each role can do.</p>
        <PermissionMatrix roles={roles.map((r) => r.name)} rows={matrix} />
      </TabsContent>
    </Tabs>
  );
}
