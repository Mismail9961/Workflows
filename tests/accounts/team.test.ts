import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { admin, lastToken, newEmail } from "./helpers";
import { db, dbAs } from "@/lib/db/sql";
import { can, listWorkspaces, loadMember, PERMISSIONS, type Member } from "@/lib/auth/member";
import { listAudit } from "@/lib/team/audit";
import { acceptInvitation, cancelInvitation, invite, listInvitations, previewInvitation, resendInvitation } from "@/lib/team/invitations";
import { changeRole, listMembers, removeMember, type AssignableRole } from "@/lib/team/members";
import { loadRoles } from "@/lib/team/roles";
import { createWorkspace, deleteWorkspace, renameWorkspace } from "@/lib/team/workspaces";
import { createTenant } from "../isolation/fixtures";

afterAll(() => Promise.all([admin.end(), db().end()]));

async function person(email = newEmail()) {
  const [row] = await admin`insert into users (email, name, password_hash, email_verified_at) values (${email}, 'Person', 'x', now()) returning id`;
  return { id: row!.id as string, email };
}
async function join(owner: Member, role: AssignableRole) {
  const user = await person();
  await invite(owner, user.email, role);
  await acceptInvitation(user.id, lastToken(user.email));
  return (await loadMember(user.id, owner.workspaceId))!;
}

let owner: Member;
let otherOwner: Member;
beforeAll(async () => {
  const [a, b] = [await person(), await person()];
  owner = (await loadMember(a.id, await createWorkspace(a.id, "Acme Ops!")))!;
  otherOwner = (await loadMember(b.id, await createWorkspace(b.id, "日本")))!;
});

describe("roles", () => {
  it("gives the creator every permission", () => {
    expect([...owner.permissions].sort()).toEqual([...PERMISSIONS].sort());
  });

  it("limits the other roles", async () => {
    const [admin_, builder, operator, viewer] = [await join(owner, "admin"), await join(owner, "builder"), await join(owner, "operator"), await join(owner, "viewer")];
    expect([can(admin_, "team.manage"), can(admin_, "workspace.manage")]).toEqual([true, false]);
    expect([can(builder, "workflow.publish"), can(builder, "team.manage"), can(builder, "approval.review")]).toEqual([true, false, false]);
    expect([can(operator, "approval.review"), can(operator, "workflow.edit")]).toEqual([true, false]);
    expect([can(viewer, "run.view"), can(viewer, "run.cancel")]).toEqual([true, false]);
  });

  it("shows the enforced permissions on the Team page", async () => {
    const { roles, matrix } = await loadRoles(owner);
    expect(roles.map((r) => r.name)).toEqual(["Owner", "Admin", "Builder", "Operator", "Viewer"]);
    expect(matrix.find((r) => r.permission === "Manage budgets")!.roles).toEqual({ Owner: true, Admin: true, Builder: false, Operator: false, Viewer: false });
  });
});

describe("members", () => {
  it("applies role changes and removals at once", async () => {
    const m = await join(owner, "builder");
    expect(await changeRole(owner, m.memberId, "viewer")).toEqual({});
    expect((await loadMember(m.userId, owner.workspaceId))!.roleName).toBe("Viewer");
    expect(await removeMember(owner, m.memberId)).toEqual({});
    expect(await loadMember(m.userId, owner.workspaceId)).toBeNull();
    expect(await listWorkspaces(m.userId)).toEqual([]);
  });

  it("protects the Owner and your own access", async () => {
    const boss = await join(owner, "admin");
    expect((await changeRole(boss, owner.memberId, "viewer")).error).toContain("Owner");
    expect((await removeMember(boss, owner.memberId)).error).toContain("Owner");
    expect((await changeRole(boss, boss.memberId, "viewer")).error).toContain("your own");
  });

  it("cannot reach people in another workspace", async () => {
    const m = await join(owner, "builder");
    expect((await removeMember(otherOwner, m.memberId)).error).toBeDefined();
    expect((await changeRole(otherOwner, m.memberId, "viewer")).error).toBeDefined();
    expect(await loadMember(otherOwner.userId, owner.workspaceId)).toBeNull();
    expect((await listMembers(otherOwner)).map((x) => x.id)).toEqual([otherOwner.memberId]);
  });
});

describe("invitations", () => {
  it("works only for the invited email, once", async () => {
    const [guest, stranger] = [await person(), await person()];
    await invite(owner, guest.email, "operator");
    const token = lastToken(guest.email);
    expect(await previewInvitation(token)).toMatchObject({ workspaceName: "Acme Ops!", email: guest.email, roleName: "Operator" });
    expect(await acceptInvitation(stranger.id, token)).toBeNull();
    expect(await acceptInvitation(guest.id, token)).toBe(owner.workspaceId);
    expect(await acceptInvitation(guest.id, token)).toBeNull();
    expect((await invite(owner, guest.email, "admin")).error).toContain("already");
  });

  it("replaces the old link when resent, and stops working when cancelled", async () => {
    const guest = await person();
    await invite(owner, guest.email, "viewer");
    const first = lastToken(guest.email);
    const find = async () => (await listInvitations(owner)).filter((i) => i.email === guest.email);
    await resendInvitation(owner, (await find())[0]!.id);
    expect(await find()).toHaveLength(1);
    expect(await previewInvitation(first)).toBeNull();
    const [waiting] = await find();
    expect((await cancelInvitation(otherOwner, waiting!.id)).error).toBeDefined();
    expect(await cancelInvitation(owner, waiting!.id)).toEqual({});
    expect(await acceptInvitation(guest.id, lastToken(guest.email))).toBeNull();
  });

  it("refuses an expired invitation", async () => {
    const guest = await person();
    await invite(owner, guest.email, "viewer");
    await admin`update workspace_invitations set expires_at = now() - interval '1 minute' where email = ${guest.email}`;
    expect(await acceptInvitation(guest.id, lastToken(guest.email))).toBeNull();
  });
});

describe("workspace", () => {
  it("records changes in the activity log, for this workspace only", async () => {
    await renameWorkspace(otherOwner, "Renamed");
    expect((await listAudit(otherOwner)).map((e) => [e.who, e.what])).toEqual([["Person", "Renamed the workspace to Renamed"]]);
  });

  it("is deleted with everything in it, by the Owner only", async () => {
    const tenant = await createTenant(admin, "full");
    const target = (await loadMember(tenant.userId, tenant.workspaceId))!;
    const boss = await join(target, "admin");
    await expect(deleteWorkspace(boss)).rejects.toThrow("not allowed");
    await expect(dbAs(otherOwner, (tx) => tx`select delete_workspace(${tenant.workspaceId})`)).rejects.toThrow("not allowed");
    await deleteWorkspace(target);
    expect(await admin`select 1 from workflows where workspace_id = ${tenant.workspaceId}`).toHaveLength(0);
  });
});
