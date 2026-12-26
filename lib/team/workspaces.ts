import { randomBytes } from "node:crypto";
import { dbAs } from "@/lib/db/sql";
import type { Member } from "@/lib/auth/member";
import { audit } from "./audit";

export async function createWorkspace(userId: string, name: string): Promise<string> {
  const base = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "workspace";
  const slug = `${base}-${randomBytes(4).toString("hex")}`;
  const [row] = await dbAs({ userId }, (tx) => tx`select create_workspace(${name}, ${slug}) as id`);
  return row!.id;
}

export async function renameWorkspace(member: Member, name: string) {
  await dbAs(member, async (tx) => {
    await tx`update workspaces set name = ${name} where id = ${member.workspaceId}`;
    await audit(tx, member, "workspace.renamed", "workspace", member.workspaceId, `Renamed the workspace to ${name}`);
  });
}

export async function deleteWorkspace(member: Member) {
  await dbAs(member, (tx) => tx`select delete_workspace(${member.workspaceId})`);
}
