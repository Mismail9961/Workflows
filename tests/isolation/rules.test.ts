import { randomUUID } from "node:crypto";
import postgres from "postgres";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { withContext } from "@/lib/db/client";
import { createTenant, type Tenant } from "./fixtures";
import { testUrl } from "./urls";

const options = { max: 2, onnotice: () => {} };
const admin = postgres(testUrl("DATABASE_ADMIN_URL"), options);
const app = postgres(testUrl("DATABASE_URL"), options);
const worker = postgres(testUrl("WORKER_DATABASE_URL"), options);
let a: Tenant;
let b: Tenant;
const as = <T>(t: Tenant, run: (tx: postgres.TransactionSql) => Promise<T>) =>
  withContext(app, { userId: t.userId, workspaceId: t.workspaceId }, run);

beforeAll(async () => {
  a = await createTenant(admin, "a");
  b = await createTenant(admin, "b");
});
afterAll(() => Promise.all([admin.end(), app.end(), worker.end()]));

describe("accounts and workspaces", () => {
  it("hides other workspaces and their people", async () => {
    const workspaces = await as(a, (tx) => tx`select id from workspaces`);
    const users = await as(a, (tx) => tx`select id from users`);
    expect(workspaces.map((w) => w.id)).toEqual([a.workspaceId]);
    expect(users.map((u) => u.id)).toEqual([a.userId]);
    const renamed = await as(a, (tx) => tx`update workspaces set name = 'x' where id = ${b.workspaceId}`);
    expect(renamed.count).toBe(0);
  });

  it("never lets the app read password hashes directly", async () => {
    await expect(as(a, (tx) => tx`select password_hash from users`)).rejects.toMatchObject({ code: "42501" });
    const [found] = await app`select * from auth_find_user(${a.email.toUpperCase()})`;
    expect(found!.id).toBe(a.userId);
  });

  it("makes the creator of a workspace its owner", async () => {
    const [made] = await withContext(app, { userId: a.userId }, (tx) => tx`select create_workspace('New', ${randomUUID()}) as id`);
    const [role] = await admin`select role_key from member_role_assignments where workspace_id = ${made!.id}`;
    expect(role!.role_key).toBe("owner");
  });

  it("accepts an invitation only for the invited email", async () => {
    const hash = randomUUID();
    await admin`insert into workspace_invitations (workspace_id, email, role_key, token_hash, expires_at)
      values (${a.workspaceId}, ${b.email}, 'viewer', ${hash}, now() + interval '1 day')`;
    const accept = (t: Tenant) => withContext(app, { userId: t.userId }, (tx) => tx`select accept_invitation(${hash})`);
    await expect(accept(a)).rejects.toThrow("invitation is not valid");
    await accept(b);
    await expect(accept(b)).rejects.toThrow("invitation is not valid");
    const [member] = await admin`select 1 from workspace_members where workspace_id = ${a.workspaceId} and user_id = ${b.userId}`;
    expect(member).toBeDefined();
  });
});

describe("data rules", () => {
  it("cannot point a row at another workspace's workflow", async () => {
    await expect(as(a, (tx) => tx`insert into automation_budgets (workspace_id, workflow_id, monthly_limit_micros)
      values (${a.workspaceId}, ${b.workflowId}, 1)`)).rejects.toMatchObject({ code: "23503" });
  });

  it("never changes a published version, even for the database owner", async () => {
    await expect(admin`update workflow_versions set version = 9 where id = ${a.versionId}`).rejects.toThrow("immutable");
  });

  it("still allows deleting a workflow with a published version", async () => {
    const t = await createTenant(admin, "c");
    await admin`update workflows set active_version_id = ${t.versionId} where id = ${t.workflowId}`;
    const deleted = await as(t, (tx) => tx`delete from workflows where id = ${t.workflowId}`);
    expect(deleted.count).toBe(1);
  });

  it("finds a webhook by its secret token without a signed-in user", async () => {
    const send = async (token: string) => (await app`select receive_webhook(${token}, '{}', null) as result`)[0]!.result;
    expect(await send(`hook-${a.workspaceId}`)).toBe("unknown"); // the automation is not live
    await admin`update workflows set active_version_id = ${a.versionId}, status = 'active' where id = ${a.workflowId}`;
    expect(await send(`hook-${a.workspaceId}`)).toBe("received");
    expect(await send("nope")).toBe("unknown");
    expect(await admin`select workspace_id from incoming_events where pending`).toEqual([{ workspace_id: a.workspaceId }]);
    await admin`delete from incoming_events where pending`;
    await admin`update workflows set status = 'draft' where id = ${a.workflowId}`;
  });
});

describe("worker", () => {
  const inA = <T>(run: (tx: postgres.TransactionSql) => Promise<T>) =>
    withContext(worker, { workspaceId: a.workspaceId }, run);

  it("can see the queue across workspaces but not their data", async () => {
    const jobs = await inA((tx) => tx`select workspace_id from jobs`);
    expect(jobs.map((j) => j.workspace_id)).toContain(b.workspaceId);
    for (const table of ["workflows", "execution_runs", "secret_values", "workspace_connections"]) {
      expect(await inA((tx) => tx`select 1 from ${tx(table)} where workspace_id = ${b.workspaceId}`)).toHaveLength(0);
    }
  });
});
