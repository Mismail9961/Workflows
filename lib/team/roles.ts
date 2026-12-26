import { dbAs } from "@/lib/db/sql";
import type { Member, Permission } from "@/lib/auth/member";

export type Role = { key: string; name: string; description: string };
export type MatrixRow = { permission: string; roles: Record<string, boolean> };

const LABELS: [string, Permission][] = [
  ["View automations and runs", "workflow.view"],
  ["Approve or reject requests", "approval.review"],
  ["Retry or cancel runs", "run.cancel"],
  ["Edit and test automations", "workflow.edit"],
  ["Publish and roll back", "workflow.publish"],
  ["Manage connections", "secret.connect"],
  ["Manage budgets", "billing.manage"],
  ["Invite and remove people", "team.manage"],
  ["Workspace settings and deleting", "workspace.manage"],
];
const ORDER = ["owner", "admin", "builder", "operator", "viewer"];

/** Built from the stored permissions, so the table on the Team page always shows what is enforced. */
export async function loadRoles(member: Member): Promise<{ roles: Role[]; matrix: MatrixRow[] }> {
  const [roles, grants] = await dbAs(member, async (tx) => [
    await tx<Role[]>`select key, name, description from roles`,
    await tx`select role_key, permission from role_permissions`,
  ] as const);
  const sorted = roles.map((r) => ({ ...r })).sort((a, b) => ORDER.indexOf(a.key) - ORDER.indexOf(b.key));
  const granted = new Set(grants.map((g) => `${g.role_key}:${g.permission}`));
  const matrix = LABELS.map(([permission, key]) => ({
    permission, roles: Object.fromEntries(sorted.map((r) => [r.name, granted.has(`${r.key}:${key}`)])),
  }));
  return { roles: sorted, matrix };
}
