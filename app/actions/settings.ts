"use server";

import { revalidatePath } from "next/cache";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { allowAttempt, changePassword, renameUser } from "@/lib/auth/accounts";
import { withPermission } from "@/lib/auth/action";
import { listWorkspaces } from "@/lib/auth/member";
import { clientIp } from "@/lib/auth/request";
import { nameSchema, passwordSchema, workspaceNameSchema, type FormResult } from "@/lib/auth/schemas";
import { requireUser, WORKSPACE_COOKIE } from "@/lib/auth/session";
import { endOtherSessions } from "@/lib/auth/sessions";
import { acceptInvitation } from "@/lib/team/invitations";
import { setRetention } from "@/lib/team/retention";
import { DATA_DAYS, HISTORY_DAYS, type Retention } from "@/lib/team/retention-days";
import { createWorkspace, deleteWorkspace, renameWorkspace } from "@/lib/team/workspaces";

const retentionSchema = z.object({ data: z.literal(DATA_DAYS, "Choose one of the options."), history: z.literal(HISTORY_DAYS, "Choose one of the options.") })
  .refine((d) => d.data <= d.history, "Details cannot be kept longer than the runs themselves.");

/** Only a preference: membership is checked again on every request. */
const openWorkspace = async (id: string) =>
  (await cookies()).set(WORKSPACE_COOKIE, id, {
    httpOnly: true, sameSite: "lax", secure: process.env.APP_URL?.startsWith("https://"), maxAge: 365 * 24 * 60 * 60,
  });

export async function saveProfile(data: FormData): Promise<FormResult> {
  const user = await requireUser();
  const name = nameSchema.safeParse(data.get("name"));
  if (!name.success) return { errors: { name: name.error.issues[0]!.message } };
  await renameUser(user.id, name.data);
  revalidatePath("/", "layout");
  return { notice: "Profile saved" };
}

export async function savePassword(data: FormData): Promise<FormResult> {
  const user = await requireUser();
  const next = passwordSchema.safeParse(data.get("next"));
  if (!next.success) return { errors: { next: next.error.issues[0]!.message } };
  if (!(await allowAttempt("password", user.id, clientIp(await headers())))) return { error: "Too many tries. Wait 15 minutes, then try again." };
  const ok = await changePassword(user, String(data.get("current") ?? "").slice(0, 201), next.data);
  if (!ok) return { errors: { current: "That is not your current password." } };
  revalidatePath("/settings");
  return { notice: "Password changed. Other devices were signed out." };
}

export async function signOutOtherDevices(): Promise<FormResult> {
  const user = await requireUser();
  await endOtherSessions(user);
  revalidatePath("/settings");
  return { notice: "Signed out everywhere else" };
}

export async function newWorkspace(data: FormData): Promise<FormResult> {
  const user = await requireUser();
  const name = workspaceNameSchema.safeParse(data.get("name"));
  if (!name.success) return { errors: { name: name.error.issues[0]!.message } };
  await openWorkspace(await createWorkspace(user.id, name.data));
  redirect("/onboarding/invite");
}

export async function switchWorkspace(id: string): Promise<FormResult> {
  const user = await requireUser();
  if (!(await listWorkspaces(user.id)).some((w) => w.id === id)) return { error: "You are no longer in that workspace." };
  await openWorkspace(id);
  redirect("/dashboard");
}

export async function acceptInvite(token: string): Promise<FormResult> {
  const user = await requireUser();
  const workspaceId = await acceptInvitation(user.id, token);
  if (!workspaceId) return { error: "This invitation has expired or was already used. Ask for a new one." };
  await openWorkspace(workspaceId);
  redirect("/dashboard");
}

export async function saveWorkspace(data: FormData): Promise<FormResult> {
  return withPermission("workspace.manage", async (member) => {
    const name = workspaceNameSchema.safeParse(data.get("name"));
    if (!name.success) return { errors: { name: name.error.issues[0]!.message } };
    await renameWorkspace(member, name.data);
    return { notice: "Workspace saved" };
  });
}

export async function saveRetention(input: Retention): Promise<FormResult> {
  return withPermission("workspace.manage", async (member) => {
    const days = retentionSchema.safeParse(input);
    if (!days.success) return { error: days.error.issues[0]!.message };
    await setRetention(member, days.data);
    return { notice: "Saved" };
  });
}

export async function removeWorkspace(typedName: string): Promise<FormResult> {
  const result = await withPermission("workspace.manage", async (member) => {
    if (typedName !== member.workspaceName) return { error: "The name does not match." };
    await deleteWorkspace(member);
    return {};
  });
  if (result.error) return result;
  (await cookies()).delete(WORKSPACE_COOKIE);
  redirect("/dashboard");
}
