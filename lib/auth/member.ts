import { dbAs } from "@/lib/db/sql";

export const PERMISSIONS = [
  "workflow.view", "workflow.create", "workflow.edit", "workflow.delete", "workflow.test", "workflow.publish",
  "workflow.rollback", "run.view", "run.execute", "run.cancel", "run.pause", "run.resume", "approval.review",
  "secret.connect", "secret.revoke", "billing.manage", "team.manage", "workspace.manage",
] as const;
export type Permission = (typeof PERMISSIONS)[number];

export type WorkspaceSummary = { id: string; name: string };
/** One person in one workspace, with what their role allows. */
export type Member = {
  userId: string; memberId: string; workspaceId: string; workspaceName: string;
  roleName: string; permissions: Permission[];
};

export class PermissionError extends Error {
  constructor() { super("You do not have permission to do this. Ask an Owner or Admin."); }
}

export const can = (member: Member, permission: Permission) => member.permissions.includes(permission);

export const listWorkspaces = (userId: string): Promise<WorkspaceSummary[]> =>
  dbAs({ userId }, async (tx) => (await tx<WorkspaceSummary[]>`select id, name from workspaces order by created_at, id`).map((w) => ({ ...w })));

/** Read from the database every time, so a role change or removal applies at once. */
export async function loadMember(userId: string, workspaceId: string): Promise<Member | null> {
  const [row] = await dbAs({ userId, workspaceId }, (tx) => tx`
    select m.id, w.name as workspace_name, max(r.name) as role_name, array_agg(p.permission) as permissions
    from workspace_members m
    join workspaces w on w.id = m.workspace_id
    join member_role_assignments a on a.workspace_id = m.workspace_id and a.member_id = m.id
    join roles r on r.key = a.role_key
    join role_permissions p on p.role_key = r.key
    where m.workspace_id = ${workspaceId} and m.user_id = ${userId}
    group by m.id, w.name`);
  if (!row) return null;
  return {
    userId, memberId: row.id, workspaceId, workspaceName: row.workspace_name,
    roleName: row.role_name, permissions: row.permissions,
  };
}
