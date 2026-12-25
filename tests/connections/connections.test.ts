import { randomBytes, randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { admin } from "../accounts/helpers";
import { createTenant } from "../isolation/fixtures";
import { loadMember, type Member } from "@/lib/auth/member";
import { archiveAutomation, createAutomation } from "@/lib/automations/store";
import { openLogin } from "@/lib/connections/login";
import { finishSignIn, startSignIn } from "@/lib/connections/sign-in";
import { getConnection, listConnections, revokeConnection, saveKeyConnection } from "@/lib/connections/store";
import { testConnection } from "@/lib/connections/test";
import { db, dbAs } from "@/lib/db/sql";
import { safeFetch } from "@/lib/net/safe-fetch";
import { startTest } from "@/lib/runs/start";
import { addNode, changeNode, emptyGraph } from "@/lib/workflow/edit";
import type { Connector, HttpRequest, HttpResponse } from "@/lib/workflow/node";
import { liveServices } from "@/worker/services";

vi.mock("@/lib/net/safe-fetch", async (original) => ({ ...(await original<object>()), safeFetch: vi.fn() }));
const GOOGLE_SCOPE = "openid https://www.googleapis.com/auth/userinfo.email https://www.googleapis.com/auth/gmail.send https://www.googleapis.com/auth/spreadsheets";

let a: Member, b: Member;
let calls: HttpRequest[] = [];
/** How the pretend Google and Slack answer. */
let replies: Record<string, HttpResponse> = {};
const ok = (body: unknown): HttpResponse => ({ status: 200, body });
const send = async (request: HttpRequest) => {
  calls.push(request);
  return replies[new URL(request.url).pathname] ?? { status: 500, body: "unexpected" };
};
const run = (member: Member) => <T>(fn: Parameters<typeof dbAs<T>>[1]) => dbAs(member, fn);
const stateOf = (url: string) => new URL(url).searchParams.get("state")!;
const back = (state: string, extra: Record<string, string> = { code: "one-time" }) => new URLSearchParams({ state, ...extra });

beforeAll(async () => {
  Object.assign(process.env, {
    SECRETS_KEY: randomBytes(32).toString("base64"), GOOGLE_CLIENT_ID: "gid", GOOGLE_CLIENT_SECRET: "gsecret", SLACK_CLIENT_ID: "sid", SLACK_CLIENT_SECRET: "ssecret",
  });
  const [x, y] = [await createTenant(admin, "con-a"), await createTenant(admin, "con-b")];
  await admin`delete from workspace_connections where workspace_id in (${x.workspaceId}, ${y.workspaceId})`; // rows from the fixtures
  a = (await loadMember(x.userId, x.workspaceId))!;
  b = (await loadMember(y.userId, y.workspaceId))!;
});
beforeEach(() => {
  calls = [];
  vi.mocked(safeFetch).mockReset();
  replies = {
    "/token": ok({ access_token: "g-access", refresh_token: "g-refresh", expires_in: 3600, scope: GOOGLE_SCOPE }),
    "/v1/userinfo": ok({ sub: "g-1", email: "me@example.com" }),
    "/revoke": ok({}),
    "/api/oauth.v2.access": ok({ ok: true, access_token: "xoxb-1", scope: "chat:write,chat:write.public", team: { id: "T1", name: "Acme" } }),
    "/api/auth.test": ok({ ok: true }), "/api/auth.revoke": ok({ ok: true, revoked: true }),
  };
});
afterAll(() => Promise.all([admin.end(), db().end()]));

const connect = async (provider: "google" | "slack", member = a) => finishSignIn(member, provider, back(stateOf(await startSignIn(member, provider))), send);
const newKey = async (member = a) => (await saveKeyConnection(member, { name: "Shop", key: "k-secret-1", settings: { url: "https://api.example.com/me", host: "api.example.com", header: "X-API-Key", prefix: "" } })) as string;
const statusOf = async (id: string) => (await getConnection(a, id))?.status;

describe("signing in", () => {
  it("asks for lasting access and only what is needed", async () => {
    const url = new URL(await startSignIn(a, "google"));
    expect(url.origin).toBe("https://accounts.google.com");
    expect(url.searchParams.get("redirect_uri")).toBe("https://app.example.com/api/connections/google/callback");
    expect(url.searchParams.get("scope")).toBe(GOOGLE_SCOPE);
    expect(url.searchParams.get("access_type")).toBe("offline");
    expect(url.toString()).not.toContain("gsecret");
  });
  it("saves the account with its secrets encrypted", async () => {
    const id = await connect("google");
    const saved = await getConnection(a, id);
    expect(saved).toMatchObject({ connector: "google", account: "me@example.com", status: "connected" });
    expect(JSON.stringify([saved, await listConnections(a)])).not.toMatch(/g-access|g-refresh/);
    const rows = await admin`select v.ciphertext from secret_references r join secret_values v on v.id = r.secret_value_id where r.connection_id = ${id}`;
    expect(rows).toHaveLength(2);
    for (const row of rows) expect(row.ciphertext.toString()).not.toMatch(/g-access|g-refresh/);
    const [log] = await admin`select details from audit_logs where target_id = ${id}`;
    expect(JSON.stringify(log)).not.toMatch(/g-access|g-refresh/);
  });
  it("updates the same account instead of adding it twice", async () => {
    expect(await connect("slack")).toBe(await connect("slack"));
  });
  it("accepts each answer once, from the same person, workspace and provider", async () => {
    const state = stateOf(await startSignIn(a, "slack"));
    await expect(finishSignIn(b, "slack", back(state), send)).rejects.toThrow("started somewhere else");
    await expect(finishSignIn(a, "google", back(state), send)).rejects.toThrow("started somewhere else");
    await finishSignIn(a, "slack", back(state), send);
    await expect(finishSignIn(a, "slack", back(state), send)).rejects.toThrow("started somewhere else");
    await expect(finishSignIn(a, "slack", new URLSearchParams({ code: "x" }), send)).rejects.toThrow("started somewhere else");
  });
  it("refuses an answer that comes too late", async () => {
    const state = stateOf(await startSignIn(a, "slack"));
    await admin`update oauth_states set expires_at = now() - interval '1 second' where workspace_id = ${a.workspaceId}`;
    await expect(finishSignIn(a, "slack", back(state), send)).rejects.toThrow("too long");
  });
  it("explains refusals and missing permissions", async () => {
    const no = back(stateOf(await startSignIn(a, "google")), { error: "access_denied" });
    await expect(finishSignIn(a, "google", no, send)).rejects.toThrow("did not give permission");
    replies["/token"] = ok({ access_token: "x", refresh_token: "y", scope: "openid" });
    await expect(connect("google")).rejects.toThrow("allow all of them");
  });
  it("does not swap in a different account when reconnecting", async () => {
    const id = await connect("slack");
    const again = async () => finishSignIn(a, "slack", back(stateOf(await startSignIn(a, "slack", id))), send);
    expect(await again()).toBe(id);
    replies["/api/oauth.v2.access"] = ok({ ok: true, access_token: "xoxb-2", scope: "chat:write,chat:write.public", team: { id: "T2", name: "Other" } });
    await expect(again()).rejects.toThrow("different account");
  });
});

describe("using a login", () => {
  const expire = (id: string) => admin`update secret_references set expires_at = now() where connection_id = ${id} and kind = 'access_token'`;

  it("renews it when it is about to run out, once for several steps at a time", async () => {
    const id = await connect("google");
    await expire(id);
    calls = [];
    replies["/token"] = ok({ access_token: "g-new", expires_in: 3600 });
    const logins = await Promise.all([1, 2, 3].map(() => openLogin(run(a), a.workspaceId, id, send)));
    expect(logins.map((l) => l.headers.Authorization)).toEqual(Array(3).fill("Bearer g-new"));
    expect(calls).toHaveLength(1);
    await expire(id); // the refresh token was kept
    await openLogin(run(a), a.workspaceId, id, send);
    expect(calls[1]!.body).toContain("refresh_token=g-refresh");
  });
  it("asks for reconnecting when access has ended, but not when Google is unreachable", async () => {
    const id = await connect("google");
    await expire(id);
    replies["/token"] = { status: 503, body: "" };
    await expect(openLogin(run(a), a.workspaceId, id, send)).rejects.toThrow();
    expect(await statusOf(id)).toBe("connected");
    replies["/token"] = { status: 400, body: { error: "invalid_grant" } };
    await expect(openLogin(run(a), a.workspaceId, id, send)).rejects.toThrow("Reconnect");
    expect(await statusOf(id)).toBe("needs_reconnect");
  });
  it("cannot be reached from another workspace", async () => {
    const id = await newKey();
    expect(await getConnection(b, id)).toBeNull();
    await expect(openLogin(run(b), b.workspaceId, id, send)).rejects.toThrow("removed");
    expect(await revokeConnection(b, id, send)).toBeNull();
    expect(await saveKeyConnection(b, { id, name: "x", key: "y", settings: { url: "", host: "", header: "", prefix: "" } })).toBe(false);
    expect(await statusOf(id)).toBe("connected");
  });
  it("cannot be opened when its secret is copied to another account", async () => {
    const [from, to] = [await newKey(), await newKey()];
    const secret = (id: string) => admin`select secret_value_id as id from secret_references where connection_id = ${id}`;
    const [[x], [y]] = [await secret(from), await secret(to)];
    await admin`update secret_values t set ciphertext = s.ciphertext, iv = s.iv, auth_tag = s.auth_tag from secret_values s where s.id = ${x!.id} and t.id = ${y!.id}`;
    await expect(openLogin(run(a), a.workspaceId, to, send)).rejects.toThrow();
  });
});

describe("steps in the worker", () => {
  const step = (connector: Connector) => liveServices({}, 5000, { workspaceId: a.workspaceId, runId: randomUUID(), connector, db: run(a) }).context;

  it("sends a key only to its own site, over https, and hides it in replies", async () => {
    vi.mocked(safeFetch).mockResolvedValue(ok({ echo: "you sent k-secret-1" }));
    const context = step("http");
    const headers = await context.authHeaders(await newKey());
    expect(headers).toEqual({ "X-API-Key": "k-secret-1" });
    await expect(context.http({ method: "GET", url: "https://evil.example/", headers })).rejects.toThrow("only be used with api.example.com");
    await expect(context.http({ method: "GET", url: "http://api.example.com/", headers })).rejects.toThrow("https://");
    expect(safeFetch).not.toHaveBeenCalled();
    expect(JSON.stringify(await context.http({ method: "GET", url: "https://api.example.com/x", headers }))).not.toContain("k-secret-1");
    expect(vi.mocked(safeFetch).mock.calls[0]![1]).toMatchObject({ allowedHosts: ["api.example.com"] }); // also covers redirects
  });
  it("refuses an account of a different app", async () => {
    await expect(step("http").authHeaders(await connect("google"))).rejects.toThrow("different app");
    await expect(step("http").authHeaders("not-an-id")).rejects.toThrow("removed");
  });
  it("marks an account when the service says its access has ended", async () => {
    const id = await connect("slack");
    vi.mocked(safeFetch).mockResolvedValue(ok({ ok: false, error: "token_revoked" }));
    const context = step("slack");
    await context.http({ method: "POST", url: "https://slack.com/api/chat.postMessage", headers: await context.authHeaders(id) });
    expect(await statusOf(id)).toBe("needs_reconnect");
  });
});

describe("testing and removing", () => {
  it("tests a login and marks it when it is refused", async () => {
    const id = await connect("slack");
    expect(await testConnection(a, id, send)).toBeNull();
    replies["/api/auth.test"] = ok({ ok: false, error: "invalid_auth" });
    expect(await testConnection(a, id, send)).toContain("Reconnect");
    expect(await statusOf(id)).toBe("needs_reconnect");
  });
  it("tests a key", async () => {
    const id = await newKey();
    vi.mocked(safeFetch).mockResolvedValue({ status: 404, body: "" });
    expect(await testConnection(a, id)).toBeNull();
    vi.mocked(safeFetch).mockResolvedValue({ status: 401, body: "" });
    expect(await testConnection(a, id)).toContain("refused this key");
  });
  it("deletes the secrets and ends access, even when the provider does not answer", async () => {
    const id = await connect("google");
    calls = [];
    expect(await revokeConnection(a, id, send)).toMatchObject({ told: true });
    expect(calls[0]!.body).toBe("token=g-refresh");
    const next = await connect("google"); // a new connection, not the removed one
    expect(next).not.toBe(id);
    replies["/revoke"] = { status: 500, body: "" };
    expect(await revokeConnection(a, next, send)).toMatchObject({ told: false });
    expect(await admin`select 1 from secret_references where connection_id in (${id}, ${next})`).toHaveLength(0);
    expect(await getConnection(a, next)).toBeNull();
    const [left] = await admin`select count(*)::int as n from secret_values v where workspace_id = ${a.workspaceId}
      and length(iv) = 12 and auth_tag <> decode(repeat('00', 16), 'hex') and not exists (select 1 from secret_references r where r.secret_value_id = v.id)`;
    expect(left!.n).toBe(0);
  });
  it("shows where an account is used and stops live tests without it", async () => {
    const id = await newKey();
    const added = addNode(emptyGraph("Uses it"), "trigger.manual");
    const step = addNode(added.graph, "http.request", added.id);
    const graph = changeNode(step.graph, step.id, { config: { method: "GET", url: "https://api.example.com/x", headers: {}, body: "", connectionId: id } });
    const workflowId = await createAutomation(a, "Uses it", graph);
    expect((await getConnection(a, id))!.usedBy).toEqual([{ id: workflowId, name: "Uses it" }]);
    const live = () => startTest(a, { workflowId, mode: "live", payload: {} });
    expect(await live()).toHaveProperty("runId");
    await admin`update workspace_connections set status = 'needs_reconnect' where id = ${id}`;
    expect(await live()).toMatchObject({ error: expect.stringContaining("needs reconnecting") });
    await revokeConnection(a, id, send);
    expect(await live()).toMatchObject({ error: expect.stringContaining("was removed") });
    expect(await startTest(a, { workflowId, mode: "mock", payload: {} })).toHaveProperty("runId");
    await archiveAutomation(a, workflowId);
  });
});
