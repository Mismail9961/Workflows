import type { Metadata } from "next";
import { PageShell } from "@/components/layout/page-shell";
import { TeamTabs } from "@/components/team/team-tabs";
import { can } from "@/lib/auth/member";
import { requirePageAccess } from "@/lib/auth/session";
import { timeAgo } from "@/lib/format";
import { listInvitations } from "@/lib/team/invitations";
import { listMembers } from "@/lib/team/members";
import { loadRoles } from "@/lib/team/roles";

export const metadata: Metadata = { title: "Team" };

export default async function TeamPage() {
  const member = await requirePageAccess("workflow.view");
  const canManage = can(member, "team.manage");
  const [members, { roles, matrix }, invites] = await Promise.all([
    listMembers(member), loadRoles(member), canManage ? listInvitations(member) : [],
  ]);
  return (
    <PageShell title="Team" description="Who can do what in this workspace.">
      <TeamTabs members={members} roles={roles} matrix={matrix} canManage={canManage}
        invites={invites.map(({ sentAt, ...i }) => ({ ...i, sent: timeAgo(sentAt) }))} />
    </PageShell>
  );
}
