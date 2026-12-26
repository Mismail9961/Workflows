import { dbAs } from "@/lib/db/sql";
import type { Member } from "@/lib/auth/member";
import type { ASSIGNABLE_ROLES } from "@/lib/auth/schemas";
import { audit } from "./audit";

export type AssignableRole = (typeof ASSIGNABLE_ROLES)[number];
export type TeamMember = { id: string; name: string; email: string; roleKey: string; isYou: boolean };
export type Outcome = { error?: string };

export async function listMembers(member: Member): Promise<TeamMember[]> {
  const rows = await dbAs(member, (tx) => tx`
    select m.id, m.user_id, u.name, u.email, a.role_key from workspace_members m
    join users u on u.id = m.user_id
    join member_role_assignments a on a.workspace_id = m.workspace_id and a.member_id = m.id
    where m.workspace_id = ${member.workspaceId} order by m.created_at`);
  return rows.map((r) => ({ id: r.id, name: r.name, email: r.email, roleKey: r.role_key, isYou: r.user_id === member.userId }));
}

/** Finds someone whose access may be changed. The Owner and yourself are off limits, so a workspace always has an Owner. */
async function editable(member: Member, memberId: string) {
  const target = (await listMembers(member)).find((m) => m.id === memberId);
  if (!target) return { error: "That person is no longer in this workspace." };
  if (target.roleKey === "owner") return { error: "The Owner cannot be changed or removed." };
  if (target.isYou) return { error: "You cannot change your own access." };
  return { target };
}

export async function changeRole(member: Member, memberId: string, role: AssignableRole): Promise<Outcome> {
  const { target, error } = await editable(member, memberId);
  if (!target) return { error };
  await dbAs(member, async (tx) => {
    await tx`update member_role_assignments set role_key = ${role}
      where workspace_id = ${member.workspaceId} and member_id = ${memberId} and role_key <> 'owner'`;
    await audit(tx, member, "member.role_changed", "member", memberId, `Changed ${target.name}'s role from ${target.roleKey} to ${role}`);
  });
  return {};
}

export async function removeMember(member: Member, memberId: string): Promise<Outcome> {
  const { target, error } = await editable(member, memberId);
  if (!target) return { error };
  await dbAs(member, async (tx) => {
    await tx`delete from workspace_members where workspace_id = ${member.workspaceId} and id = ${memberId}`;
    await audit(tx, member, "member.removed", "member", memberId, `Removed ${target.name}`);
  });
  return {};
}
