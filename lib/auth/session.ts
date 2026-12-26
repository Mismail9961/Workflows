import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { auth } from "./auth";
import { can, listWorkspaces, loadMember, PermissionError, type Member, type Permission } from "./member";
import { loadSessionUser, type SessionUser } from "./sessions";

export const WORKSPACE_COOKIE = "workspace";

export const getUser = cache(async (): Promise<SessionUser | null> => {
  const claims = (await auth())?.user as { id?: string; sessionId?: string } | undefined;
  return claims?.id && claims.sessionId ? loadSessionUser(claims.id, claims.sessionId) : null;
});

/** The person in the workspace they last chose, or their first one. */
export const getMember = cache(async (): Promise<Member | null> => {
  const user = await getUser();
  if (!user) return null;
  const all = await listWorkspaces(user.id);
  const chosen = (await cookies()).get(WORKSPACE_COOKIE)?.value;
  const workspace = all.find((w) => w.id === chosen) ?? all[0];
  return workspace ? loadMember(user.id, workspace.id) : null;
});

/** For pages and actions that need a login but no workspace. */
export async function requireUser(): Promise<SessionUser> {
  return (await getUser()) ?? redirect("/login");
}

/** For server actions and API routes. Throws PermissionError when the role does not allow it. */
export async function requirePermission(permission: Permission): Promise<Member> {
  const member = await getMember();
  if (!member || !can(member, permission)) throw new PermissionError();
  return member;
}

/** For pages: sends people to log in, set up a workspace, or a clear "no access" page. */
export async function requirePageAccess(permission: Permission): Promise<Member> {
  await requireUser();
  const member = await getMember();
  if (!member) redirect("/onboarding/welcome");
  if (!can(member, permission)) redirect("/no-permission");
  return member;
}
