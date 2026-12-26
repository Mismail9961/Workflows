import { db, dbAs } from "@/lib/db/sql";
import { sendInvitation } from "@/lib/email/messages";
import type { Member } from "@/lib/auth/member";
import { hashToken, newToken } from "@/lib/auth/tokens";
import { audit } from "./audit";
import type { AssignableRole, Outcome } from "./members";

export type Invitation = { id: string; email: string; roleKey: string; sentAt: Date; expired: boolean };
export type InvitationPreview = { workspaceName: string; email: string; roleName: string };

export async function listInvitations(member: Member): Promise<Invitation[]> {
  const rows = await dbAs(member, (tx) => tx`select id, email, role_key, created_at, expires_at < now() as expired
    from workspace_invitations where workspace_id = ${member.workspaceId} and accepted_at is null order by created_at desc`);
  return rows.map((r) => ({ id: r.id, email: r.email, roleKey: r.role_key, sentAt: r.created_at, expired: r.expired }));
}

/** Also used to resend: a new invitation replaces the older one for that email, and its link. */
export async function invite(member: Member, email: string, role: AssignableRole): Promise<Outcome> {
  const { token, hash } = newToken();
  const sent = await dbAs(member, async (tx) => {
    const [existing] = await tx`select 1 from workspace_members m join users u on u.id = m.user_id
      where m.workspace_id = ${member.workspaceId} and lower(u.email) = ${email}`;
    if (existing) return null;
    await tx`delete from workspace_invitations
      where workspace_id = ${member.workspaceId} and lower(email) = ${email} and accepted_at is null`;
    const [row] = await tx`insert into workspace_invitations (workspace_id, email, role_key, token_hash, invited_by, expires_at)
      values (${member.workspaceId}, ${email}, ${role}, ${hash}, ${member.userId}, now() + interval '7 days') returning id`;
    await audit(tx, member, "member.invited", "invitation", row!.id, `Invited ${email} as ${role}`);
    const [names] = await tx`select u.name as inviter, r.name as role from users u, roles r where u.id = ${member.userId} and r.key = ${role}`;
    return names!;
  });
  if (!sent) return { error: `${email} is already in this workspace.` };
  await sendInvitation(email, token, sent.inviter, member.workspaceName, sent.role);
  return {};
}

export async function resendInvitation(member: Member, id: string): Promise<Outcome> {
  const found = (await listInvitations(member)).find((i) => i.id === id);
  if (!found) return { error: "That invitation is no longer waiting." };
  return invite(member, found.email, found.roleKey as AssignableRole);
}

export async function cancelInvitation(member: Member, id: string): Promise<Outcome> {
  return dbAs(member, async (tx) => {
    const [gone] = await tx`delete from workspace_invitations
      where workspace_id = ${member.workspaceId} and id = ${id} and accepted_at is null returning email`;
    if (!gone) return { error: "That invitation is no longer waiting." };
    await audit(tx, member, "member.invite_cancelled", "invitation", id, `Cancelled the invitation for ${gone.email}`);
    return {};
  });
}

export async function previewInvitation(token: string): Promise<InvitationPreview | null> {
  const [row] = await db()`select * from invitation_preview(${hashToken(token)})`;
  return row ? { workspaceName: row.workspace_name, email: row.email, roleName: row.role_name } : null;
}

/** Returns the workspace joined, or null when the link is used, expired or for another email. */
export async function acceptInvitation(userId: string, token: string): Promise<string | null> {
  try {
    const [row] = await dbAs({ userId }, (tx) => tx`select accept_invitation(${hashToken(token)}) as id`);
    return row!.id;
  } catch (error) {
    if (error instanceof Error && error.message === "invitation is not valid") return null;
    throw error;
  }
}
