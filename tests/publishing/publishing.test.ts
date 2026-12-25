import { randomBytes, randomUUID } from "node:crypto";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { admin } from "../accounts/helpers";
import { build, drain, http, start as startTestRun, status, t, worker } from "../runs/helpers";
import type { Member } from "@/lib/auth/member";
import { archiveAutomation, createAutomation, getAutomation, saveDraft } from "@/lib/automations/store";
import { getConnection, revokeConnection, saveKeyConnection } from "@/lib/connections/store";
import { newWebhookAddress, pause, publish, resume, rollback } from "@/lib/publishing/publish";
import { getPublication, runNow } from "@/lib/publishing/store";
import { acceptWebhook, MAX_BYTES } from "@/lib/publishing/webhook";
import { getRun, listRuns } from "@/lib/runs/store";
import { addNode, changeNode, emptyGraph } from "@/lib/workflow/edit";
import type { Graph } from "@/lib/workflow/graph";
import { nextTime } from "@/lib/workflow/schedule";
import { startDue } from "@/worker/triggers";

beforeAll(async () => {
  process.env.SECRETS_KEY = randomBytes(32).toString("base64");
  await admin`update schedules set active = false`; // rows from the fixtures
});

/** Starts with the given step and then calls a web service. */
function startsWith(type: string, config: Record<string, unknown> = {}, url = "https://api.example.com/one"): Graph {
  const first = addNode(emptyGraph("Live"), type);
  const next = addNode(changeNode(first.graph, first.id, { config }), "http.request", first.id);
  return changeNode(next.graph, next.id, { config: http("POST", url)[1] });
}
async function make(graph: Graph, member: Member = t.a) {
  const id = await createAutomation(member, "Live", graph);
  expect(await publish(member, id, 1)).toEqual({ version: 1 });
  return id;
}
async function edit(id: string, graph: Graph) {
  const { draft } = (await getAutomation(t.a, id))!;
  await saveDraft(t.a, id, draft.revision, graph);
  return draft.revision + 1;
}
const post = async (url: string, body: unknown = {}, headers: Record<string, string> = {}) => (await acceptWebhook(url.split("/").at(-1)!, new Request("https://app.example.com/", {
  method: "POST", body: typeof body === "string" ? body : JSON.stringify(body), headers: { "Content-Type": "application/json", ...headers },
}))).status;
const addressOf = async (id: string) => (await getPublication(t.a, id)).current!.webhookUrl!;
const runsOf = (id: string) => listRuns(t.a, { workflowId: id });
const makeDue = (id: string) => admin`update schedules set next_run_at = now() - interval '3 hours' where workflow_id = ${id}`;
const go = async () => { await startDue(worker); await drain(); };

describe("versions", () => {
  it("keeps what was published while the draft moves on, and can go back", async () => {
    const [one, two] = [startsWith("trigger.manual"), startsWith("trigger.manual", {}, "https://api.example.com/two")];
    const id = await make(one);
    const revision = await edit(id, two);
    expect(await getPublication(t.a, id)).toMatchObject({ changed: true, current: { version: 1 } });
    await runNow(t.a, id); await drain();
    expect(t.calls.at(-1)!.url).toContain("/one");
    expect(await publish(t.a, id, revision)).toEqual({ version: 2 });
    await runNow(t.a, id); await drain();
    expect(t.calls.at(-1)!.url).toContain("/two");

    const { versions } = await getPublication(t.a, id);
    expect(versions.map((v) => [v.version, v.current])).toEqual([[2, true], [1, false]]);
    expect(await rollback(t.a, id, versions[1]!.id)).toEqual({ version: 1 });
    await runNow(t.a, id); await drain();
    expect(t.calls.at(-1)!.url).toContain("/one");
    expect((await getAutomation(t.a, id))!.draft.graph).toEqual(two);
    expect((await getPublication(t.a, id)).versions).toHaveLength(2);
  });
  it("refuses unfinished, unchanged and unseen drafts", async () => {
    const id = await make(startsWith("trigger.manual"));
    expect(await publish(t.a, id, 1)).toMatchObject({ error: expect.stringContaining("Nothing has changed") });
    const revision = await edit(id, startsWith("trigger.manual", {}, "https://api.example.com/two"));
    expect(await publish(t.a, id, revision - 1)).toMatchObject({ error: expect.stringContaining("Someone just changed") });
    const unfinished = await edit(id, startsWith("trigger.manual", {}, "nope"));
    expect(await publish(t.a, id, unfinished)).toMatchObject({ error: expect.stringContaining("Fix this first") });
    expect((await getPublication(t.a, id)).versions).toHaveLength(1);
  });
  it("gives two people publishing at once one version", async () => {
    const id = await createAutomation(t.a, "Live", startsWith("trigger.manual"));
    const results = await Promise.all([publish(t.a, id, 1), publish(t.a, id, 1)]);
    expect(results.filter((r) => "version" in r)).toHaveLength(1);
  });
  it("does not go live, or back, with an account that was removed", async () => {
    const connectionId = (await saveKeyConnection(t.a, { name: "Shop", key: "k", settings: { url: "https://api.example.com", host: "api.example.com", header: "X-Key", prefix: "" } })) as string;
    const graph = startsWith("trigger.manual");
    const withAccount = changeNode(graph, graph.nodes[1]!.id, { config: { ...graph.nodes[1]!.config, connectionId } });
    const id = await make(withAccount);
    expect(await publish(t.a, id, await edit(id, graph))).toEqual({ version: 2 });
    const { versions } = await getPublication(t.a, id);
    expect((await getConnection(t.a, connectionId))!.usedBy).toHaveLength(0);
    await rollback(t.a, id, versions[1]!.id);
    expect((await getConnection(t.a, connectionId))!.usedBy).toHaveLength(1); // the live version, not the draft
    await rollback(t.a, id, versions[0]!.id);
    await revokeConnection(t.a, connectionId);
    expect(await rollback(t.a, id, versions[1]!.id)).toMatchObject({ error: expect.stringContaining("removed") });
  });
  it("is closed to other workspaces", async () => {
    const id = await make(startsWith("trigger.webhook"));
    const { versions } = await getPublication(t.a, id);
    expect(await getPublication(t.b, id)).toEqual({ versions: [], current: null, changed: false });
    expect(await publish(t.b, id, 1)).toHaveProperty("error");
    expect(await rollback(t.b, id, versions[0]!.id)).toHaveProperty("error");
    expect(await runNow(t.b, id)).toHaveProperty("error");
    expect(await pause(t.b, id)).toBe(false);
    expect(await newWebhookAddress(t.b, id)).toBe(false);
  });
});

describe("webhooks", () => {
  it("starts a live run with what was sent", async () => {
    const id = await make(startsWith("trigger.webhook"));
    expect(await post(await addressOf(id), { name: "Sam\u0000" })).toBe(202);
    await go();
    const [run] = await runsOf(id);
    const view = (await getRun(t.a, run!.id))!;
    expect(view).toMatchObject({ status: "succeeded", mode: "live", startedBy: "a webhook" });
    expect(view.steps[0]!.output).toContain("Sam");
    await go();
    expect(await runsOf(id)).toHaveLength(1);
  });
  it("starts once for an event that is sent again", async () => {
    const id = await make(startsWith("trigger.webhook"));
    const url = await addressOf(id);
    for (const key of ["a", "a", "b"]) expect(await post(url, {}, { "Idempotency-Key": key })).toBe(202);
    for (let i = 0; i < 3; i++) await go();
    expect(await runsOf(id)).toHaveLength(2);
  });
  it("refuses wrong addresses, bad data and too much data", async () => {
    const url = await addressOf(await make(startsWith("trigger.webhook")));
    expect(await post(`x/${randomBytes(32).toString("base64url")}`)).toBe(404);
    expect(await post("x/short")).toBe(404);
    expect(await post(url, "not json")).toBe(400);
    expect(await post(url, "5")).toBe(400);
    expect(await post(url, { big: "x".repeat(MAX_BYTES) })).toBe(413);
  });
  it("holds back a flood without affecting other workspaces", async () => {
    const [mine, theirs] = [await make(startsWith("trigger.webhook")), await make(startsWith("trigger.webhook"), t.b)];
    await admin`insert into incoming_events (workspace_id, workflow_id, source, pending) select ${t.a.workspaceId}, ${mine}, 'webhook', true from generate_series(1, 100)`;
    expect(await post(await addressOf(mine))).toBe(429);
    expect(await post((await getPublication(t.b, theirs)).current!.webhookUrl!)).toBe(202);
    await startDue(worker);
    expect(await listRuns(t.b, { workflowId: theirs })).toHaveLength(1);
    await admin`update incoming_events set pending = false where workflow_id = ${mine}`;
    await drain();
  });
  it("keeps its address across versions until it is replaced", async () => {
    const id = await make(startsWith("trigger.webhook"));
    const url = await addressOf(id);
    await publish(t.a, id, await edit(id, startsWith("trigger.webhook", {}, "https://api.example.com/two")));
    expect(await addressOf(id)).toBe(url);
    expect(await newWebhookAddress(t.a, id)).toBe(true);
    expect(await post(url)).toBe(404);
    expect(await post(await addressOf(id))).toBe(202);
    const [row] = await admin`select path_token_hash from webhook_endpoints where workflow_id = ${id}`;
    expect(await addressOf(id)).not.toContain(row!.path_token_hash);
    const viewer = { ...t.a, permissions: t.a.permissions.filter((p) => p !== "workflow.edit") };
    expect((await getPublication(viewer, id)).current!.webhookUrl).toBeNull();
    await go();
  });
  it("stops when paused, switched to another start or deleted", async () => {
    const id = await make(startsWith("trigger.webhook"));
    const url = await addressOf(id);
    await post(url);
    await pause(t.a, id);
    await go(); // it arrived before the pause, but must not start after it
    expect(await runsOf(id)).toHaveLength(0);
    expect(await post(url)).toBe(404);
    expect(await resume(t.a, id)).toBeNull();
    expect(await post(url)).toBe(202);
    await publish(t.a, id, await edit(id, startsWith("trigger.manual")));
    expect(await post(url)).toBe(404);
    await publish(t.a, id, await edit(id, startsWith("trigger.webhook")));
    expect(await post(url)).toBe(202);
    await archiveAutomation(t.a, id);
    expect(await post(url)).toBe(404);
    await go();
  });
});

describe("schedules", () => {
  const daily = { cron: "0 9 * * *", timezone: "Asia/Karachi" };
  it("reads times in the chosen time zone", () => {
    expect(nextTime(daily.cron, daily.timezone, new Date("2026-01-01T00:00:00Z"))!.toISOString()).toBe("2026-01-01T04:00:00.000Z");
  });
  it("runs once when due, even with two workers and missed times", async () => {
    const id = await make(startsWith("trigger.schedule", daily));
    await go();
    expect(await runsOf(id)).toHaveLength(0);
    await makeDue(id);
    await Promise.all([startDue(worker), startDue(worker)]);
    await go();
    const runs = await runsOf(id);
    expect(runs).toHaveLength(1);
    expect(await getRun(t.a, runs[0]!.id)).toMatchObject({ status: "succeeded", startedBy: "its schedule" });
    expect((await getPublication(t.a, id)).current!.nextRun!.at.getTime()).toBeGreaterThan(Date.now());
  });
  it("does not run while paused or make up for it later", async () => {
    const id = await make(startsWith("trigger.schedule", daily));
    await pause(t.a, id);
    await makeDue(id);
    await go();
    await resume(t.a, id);
    await go();
    expect(await runsOf(id)).toHaveLength(0);
  });
  it("tries again later when too many runs are waiting", async () => {
    const id = await make(startsWith("trigger.schedule", daily));
    const other = await startTestRun(build(http("GET")));
    await admin`insert into execution_runs (id, workspace_id, workflow_id, draft_graph, mode, trigger_source)
      select gen_random_uuid(), workspace_id, workflow_id, draft_graph, 'mock', 'test' from execution_runs, generate_series(1, 100) where id = ${other}`;
    await admin`insert into jobs (workspace_id, run_id) select workspace_id, id from execution_runs r where workspace_id = ${t.a.workspaceId}
      and not exists (select 1 from jobs j where j.run_id = r.id) and mode = 'mock' and trigger_source = 'test'`;
    await makeDue(id);
    const quiet = vi.spyOn(console, "error").mockImplementation(() => {});
    await startDue(worker);
    expect(await runsOf(id)).toHaveLength(0);
    await admin`update jobs set status = 'done' where workspace_id = ${t.a.workspaceId}`;
    await startDue(worker);
    expect(await runsOf(id)).toHaveLength(1);
    expect(quiet).not.toHaveBeenCalled();
    quiet.mockRestore();
    await drain();
    expect(await status((await runsOf(id))[0]!.id)).toBe("succeeded");
  });
});

it("only runs a live automation by hand", async () => {
  const id = await make(startsWith("trigger.manual"));
  await pause(t.a, id);
  expect(await runNow(t.a, id)).toEqual({ error: "This automation is not live." });
  expect(await runNow(t.a, await make(startsWith("trigger.webhook")))).toHaveProperty("error");
  expect(await runNow(t.a, randomUUID())).toHaveProperty("error");
});
