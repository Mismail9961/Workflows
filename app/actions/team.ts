"use server";

import { headers } from "next/headers";
import { allowAttempt } from "@/lib/auth/accounts";
import { withPermission } from "@/lib/auth/action";
import type { Member } from "@/lib/auth/member";
import { clientIp } from "@/lib/auth/request";
import { emailSchema, idSchema, roleSchema, type FormResult } from "@/lib/auth/schemas";
import * as invitations from "@/lib/team/invitations";
import { changeRole, removeMember } from "@/lib/team/members";

const NOT_FOUND = { error: "That is no longer here. Refresh the page." };

const tooMany = async (member: Member) => !(await allowAttempt("invite", member.userId, clientIp(await headers()), 40));
const TOO_MANY = { error: "You have sent a lot of invitations. Wait 15 minutes, then try again." };

export async function inviteMember(data: FormData): Promise<FormResult> {
  return withPermission("team.manage", async (member) => {
    const email = emailSchema.safeParse(data.get("email"));
    if (!email.success) return { errors: { email: email.error.issues[0]!.message } };
    const role = roleSchema.safeParse(data.get("role"));
    if (!role.success) return { error: "Choose a role." };
    if (await tooMany(member)) return TOO_MANY;
    const { error } = await invitations.invite(member, email.data, role.data);
    return error ? { errors: { email: error } } : { notice: `Invitation sent to ${email.data}` };
  });
}

/** The setup page: several emails at once, all as Builders. */
export async function inviteTeam(data: FormData): Promise<FormResult> {
  return withPermission("team.manage", async (member) => {
    const list = [...new Set(String(data.get("emails") ?? "").split(/[\s,;]+/).filter(Boolean).map((e) => e.toLowerCase()))];
    if (list.length === 0) return { errors: { emails: "Enter at least one email, or skip for now." } };
    if (list.length > 20) return { errors: { emails: "Invite up to 20 people at a time." } };
    const bad = list.find((e) => !emailSchema.safeParse(e).success);
    if (bad) return { errors: { emails: `“${bad}” is not a valid email address.` } };
    for (const email of list) {
      if (await tooMany(member)) return TOO_MANY;
      // Someone who is already a member needs no invitation, so that result is ignored.
      await invitations.invite(member, email, "builder");
    }
    return {};
  });
}

export async function resendInvite(id: string): Promise<FormResult> {
  return withPermission("team.manage", async (member) => {
    if (!idSchema.safeParse(id).success) return NOT_FOUND;
    if (await tooMany(member)) return TOO_MANY;
    return invitations.resendInvitation(member, id);
  });
}

export async function cancelInvite(id: string): Promise<FormResult> {
  return withPermission("team.manage", async (member) =>
    idSchema.safeParse(id).success ? invitations.cancelInvitation(member, id) : NOT_FOUND);
}

export async function changeMemberRole(memberId: string, role: string): Promise<FormResult> {
  return withPermission("team.manage", async (member) => {
    const parsed = roleSchema.safeParse(role);
    return idSchema.safeParse(memberId).success && parsed.success ? changeRole(member, memberId, parsed.data) : NOT_FOUND;
  });
}

export async function removeTeamMember(memberId: string): Promise<FormResult> {
  return withPermission("team.manage", async (member) =>
    idSchema.safeParse(memberId).success ? removeMember(member, memberId) : NOT_FOUND);
}
