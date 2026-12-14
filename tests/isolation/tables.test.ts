import postgres from "postgres";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { withContext } from "@/lib/db/client";
import { createTenant, type Tenant } from "./fixtures";
import { testUrl } from "./urls";

const options = { max: 2, onnotice: () => {} };
const admin = postgres(testUrl("DATABASE_ADMIN_URL"), options);
const app = postgres(testUrl("DATABASE_URL"), options);
let a: Tenant;
let b: Tenant;

// Read from the database, so a new table is tested without editing this file.
const probe = postgres(testUrl("DATABASE_ADMIN_URL"), options);
const tables = (
  await probe`select table_name from information_schema.columns
    where table_schema = 'public' and column_name = 'workspace_id' order by 1`
).map((row) => row.table_name as string);
await probe.end();

beforeAll(async () => {
  a = await createTenant(admin, "a");
  b = await createTenant(admin, "b");
});
afterAll(() => Promise.all([admin.end(), app.end()]));

const asA = <T>(workspaceId: string, run: (tx: postgres.TransactionSql) => Promise<T>) =>
  withContext(app, { userId: a.userId, workspaceId }, run);

/** Number of rows a write touched; 0 also when the database refuses outright. */
async function touched(write: () => Promise<{ count: number }>) {
  try {
    return (await write()).count;
  } catch (error) {
    if ((error as { code?: string }).code === "42501") return 0;
    throw error;
  }
}

describe("every table is set up for isolation", () => {
  it("covers all the workspace tables", () => expect(tables.length).toBeGreaterThanOrEqual(35));

  it("has Row Level Security on every table", async () => {
    const open = await admin`select relname from pg_class
      where relnamespace = 'public'::regnamespace and relkind = 'r' and not relrowsecurity`;
    expect(open.map((r) => r.relname)).toEqual([]);
  });

  it("has an index starting with workspace_id on every workspace table", async () => {
    const indexed = await admin`select distinct c.relname from pg_index i
      join pg_class c on c.oid = i.indrelid
      join pg_attribute att on att.attrelid = c.oid and att.attnum = i.indkey[0]
      where att.attname = 'workspace_id'`;
    const names = new Set(indexed.map((r) => r.relname));
    expect(tables.filter((t) => !names.has(t))).toEqual([]);
  });
});

describe.each(tables)("%s", (table) => {
  it("shows a member only their own workspace", async () => {
    const rows = await asA(a.workspaceId, (tx) => tx`select workspace_id from ${tx(table)}`);
    expect(rows.length).toBeGreaterThan(0);
    expect(new Set(rows.map((r) => r.workspace_id))).toEqual(new Set([a.workspaceId]));
  });

  it("shows nothing when pointed at someone else's workspace, or with no one signed in", async () => {
    expect(await asA(b.workspaceId, (tx) => tx`select 1 from ${tx(table)} where workspace_id = ${b.workspaceId}`)).toHaveLength(0);
    expect(await app`select 1 from ${app(table)}`).toHaveLength(0);
  });

  it("cannot change or delete another workspace's rows", async () => {
    for (const context of [a.workspaceId, b.workspaceId]) {
      expect(await touched(() => asA(context, (tx) => tx`update ${tx(table)} set workspace_id = workspace_id where workspace_id = ${b.workspaceId}`))).toBe(0);
      expect(await touched(() => asA(context, (tx) => tx`delete from ${tx(table)} where workspace_id = ${b.workspaceId}`))).toBe(0);
    }
    const [left] = await admin`select count(*)::int as n from ${admin(table)} where workspace_id = ${b.workspaceId}`;
    expect(left!.n).toBeGreaterThan(0);
  });

  it("cannot write into another workspace", async () => {
    const [row] = await admin`select to_jsonb(t) as data from ${admin(table)} t where workspace_id = ${b.workspaceId} limit 1`;
    for (const context of [a.workspaceId, b.workspaceId]) {
      await expect(asA(context, (tx) => tx`insert into ${tx(table)}
        select * from jsonb_populate_record(null::${tx(table)}, ${tx.json(row!.data)})`)).rejects.toMatchObject({ code: "42501" });
    }
    // Moving an own row across the boundary is refused too.
    await expect(
      asA(a.workspaceId, (tx) => tx`update ${tx(table)} set workspace_id = ${b.workspaceId} where workspace_id = ${a.workspaceId}`),
    ).rejects.toMatchObject({ code: "42501" });
  });
});
