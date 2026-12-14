"use client";

import { PermissionMatrix } from "@/components/platform/permission-matrix";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { InvitesTab } from "./invites-tab";
import { MembersTab } from "./members-tab";
import { PERMISSIONS, ROLES } from "./sample-data";

export function TeamTabs() {
  return (
    <Tabs defaultValue="members" className="space-y-6">
      <TabsList><TabsTrigger value="members">Members</TabsTrigger><TabsTrigger value="invites">Invites</TabsTrigger><TabsTrigger value="roles">Roles</TabsTrigger></TabsList>
      <TabsContent value="members"><MembersTab /></TabsContent>
      <TabsContent value="invites"><InvitesTab /></TabsContent>
      <TabsContent value="roles" className="space-y-3">
        <p className="text-sm text-muted-foreground">What each role can do. TODO(step 3): custom roles.</p>
        <PermissionMatrix roles={[...ROLES]} rows={PERMISSIONS} />
      </TabsContent>
    </Tabs>
  );
}
