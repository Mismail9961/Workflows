import { beforeEach, describe, expect, it } from "vitest";
import { admin } from "../accounts/helpers";
import { build, drain, http, status, t, worker } from "../runs/helpers";
import { createAutomation, getAutomation } from "@/lib/automations/store";
import { addCredit, getUsage, resumeBudget, setLimit } from "@/lib/budget/manage";
import { pause, publish, resume } from "@/lib/publishing/publish";
import { getPublication, runNow } from "@/lib/publishing/store";
import { startTest } from "@/lib/runs/start";
import { retryRun } from "@/lib/runs/store";
import { startDue } from "@/worker/triggers";

// Two steps: set aside 2400, and really cost 2000 plus a little for the time.
const graph = (path = "x") => build(["trigger.manual", {}], [...http("POST", `https://api.example.com/${path}`).slice(0, 2), "step-1"] as never);
const PLENTY = 1_000_000_000;
async function live() {
  const g = graph();
  const id = await createAutomation(t.a, "Orders", { ...g, name: "Orders" });
  expect(await publish(t.a, id, 1)).toEqual({ version: 1 });
  return id;
}
const alerts = (kind: string) => admin`select title, body, subject from notifications where workspace_id = ${t.a.workspaceId} and kind = ${kind}`;
const statusOf = async (id: string) => (await getAutomation(t.a, id))!.status;
const USED_UP = { error: expect.stringContaining("used up") };

beforeEach(async () => {
  const ws = t.a.workspaceId;
  await admin`delete from usage_events where workspace_id = ${ws}`;
  await admin`delete from notifications where workspace_id = ${ws}`;
  await admin`delete from credit_ledger where workspace_id = ${ws}`;
  await admin`update workspace_budgets set monthly_limit_micros = ${PLENTY}, paused_at = null, warned_at = null where workspace_id = ${ws}`;
  await admin`update schedules set active = false`;
});

describe("spending", () => {
  it("counts live steps and nothing for runs with sample data", async () => {
    const id = await createAutomation(t.a, "Test", graph());
    await startTest(t.a, { workflowId: id, mode: "mock", payload: {} }); await drain();
    expect((await getUsage(t.a)).workspace).toMatchObject({ spent: 0, held: 0 });
    const { runId } = await startTest(t.a, { workflowId: id, mode: "live", payload: {} }) as { runId: string };
    expect((await getUsage(t.a)).workspace.held).toBe(2400);
    await drain();
    const usage = await getUsage(t.a);
    expect(usage.workspace.held).toBe(0);
    expect(usage.workspace.spent).toBeGreaterThanOrEqual(2000);
    expect(usage.days.at(-1)!.micros).toBe(usage.workspace.spent);
    expect(usage.days).toHaveLength(14);
    expect(usage.automations.find((a) => a.id === id)!.spent).toBe(usage.workspace.spent);
    const [run] = await admin`select cost_micros from execution_runs where id = ${runId}`;
    expect(Number(run!.cost_micros)).toBe(usage.workspace.spent);
  });
  it("starts each month at zero", async () => {
    await admin`insert into usage_events (workspace_id, kind, quantity, cost_micros, price_version, created_at) values (${t.a.workspaceId}, 'step', 1, 5000, 1, now() - interval '32 days')`;
    expect((await getUsage(t.a)).workspace.spent).toBe(0);
  });
  it("keeps workspaces apart", async () => {
    const id = await live();
    expect(await setLimit(t.b, 1, id)).toMatchObject({ error: expect.any(String) });
    expect(await resumeBudget(t.b, id)).toMatchObject({ error: expect.any(String) });
    expect((await getUsage(t.b)).automations.map((a) => a.id)).not.toContain(id);
  });
});

describe("a used-up workspace budget", () => {
  it("warns once, then pauses everything and tells the owner once", async () => {
    const id = await live();
    await setLimit(t.a, 2500);
    await runNow(t.a, id); await drain();
    expect(await alerts("budget")).toHaveLength(1);
    expect(await statusOf(id)).toBe("active");
    expect(await runNow(t.a, id)).toMatchObject(USED_UP);
    expect(await statusOf(id)).toBe("budget_paused");
    expect(await startTest(t.a, { workflowId: id, mode: "live", payload: {} })).toMatchObject(USED_UP);
    expect(await startTest(t.a, { workflowId: id, mode: "mock", payload: {} })).toHaveProperty("runId");
    expect(await alerts("paused")).toHaveLength(1);
    expect(await alerts("budget")).toHaveLength(1);
  });
  it("needs credit and then someone to resume it", async () => {
    const [id, byHand] = [await live(), await live()];
    await pause(t.a, byHand);
    await admin`insert into usage_events (workspace_id, kind, quantity, cost_micros, price_version) values (${t.a.workspaceId}, 'step', 1, 3000, 1)`;
    await setLimit(t.a, 3000);
    expect(await statusOf(id)).toBe("budget_paused");
    expect(await resumeBudget(t.a)).toMatchObject(USED_UP);
    expect(await resume(t.a, byHand)).toMatchObject(USED_UP);
    expect(await addCredit(t.a, 50_000)).toBeNull();
    expect(await statusOf(id)).toBe("budget_paused");
    expect(await resumeBudget(t.a)).toBeNull();
    expect([await statusOf(id), await statusOf(byHand)]).toEqual(["active", "paused"]);
    expect(await runNow(t.a, id)).toHaveProperty("runId");
    await drain();
  });
  it("stops schedules, and publishing does not get around it", async () => {
    const g = build(["trigger.schedule", { cron: "0 8 * * *", timezone: "UTC" }], [...http("POST").slice(0, 2), "step-1"] as never);
    const id = await createAutomation(t.a, "Daily", g);
    await publish(t.a, id, 1);
    await setLimit(t.a, 100);
    await admin`update schedules set next_run_at = now() - interval '1 minute' where workflow_id = ${id}`;
    await startDue(worker);
    expect(await statusOf(id)).toBe("budget_paused");
    expect((await admin`select active from schedules where workflow_id = ${id}`)[0]!.active).toBe(false);
    expect(await admin`select 1 from execution_runs where workflow_id = ${id}`).toHaveLength(0);
    const other = await createAutomation(t.a, "Other", graph());
    expect(await publish(t.a, other, 1)).toEqual({ version: 1, stopped: true });
    expect((await getPublication(t.a, other)).current).toMatchObject({ version: 1 });
    await setLimit(t.a, PLENTY);
    expect(await resumeBudget(t.a)).toBeNull();
    expect((await admin`select active from schedules where workflow_id = ${id}`)[0]!.active).toBe(true);
  });
  it("lets a run that already started finish", async () => {
    const id = await live();
    const started = await runNow(t.a, id) as { runId: string };
    await setLimit(t.a, 1);
    await admin`insert into usage_events (workspace_id, kind, quantity, cost_micros, price_version) values (${t.a.workspaceId}, 'step', 1, 10, 1)`;
    await drain();
    expect(await status(started.runId)).toBe("succeeded");
    expect(await statusOf(id)).toBe("budget_paused");
  });
  it("also covers retries", async () => {
    t.reply = () => ({ status: 400, body: "no" });
    const { runId } = await runNow(t.a, await live()) as { runId: string };
    await drain();
    expect(await status(runId)).toBe("failed");
    await setLimit(t.a, 1);
    await expect(retryRun(t.a, runId)).rejects.toThrow("used up");
    expect(await status(runId)).toBe("failed");
  });
});

describe("an automation's budget", () => {
  it("stops only that automation", async () => {
    const [id, other] = [await live(), await live()];
    await setLimit(t.a, 2400, id);
    await runNow(t.a, id); await drain();
    expect(await runNow(t.a, id)).toMatchObject({ error: expect.stringContaining("of this automation is used up") });
    expect([await statusOf(id), await statusOf(other)]).toEqual(["budget_paused", "active"]);
    expect((await alerts("paused"))[0]).toMatchObject({ title: "Orders is paused", subject: id });
    await setLimit(t.a, PLENTY, id);
    expect(await resumeBudget(t.a, id)).toBeNull();
    expect(await statusOf(id)).toBe("active");
  });
  it("cannot be overspent by runs that start together", async () => {
    const id = await live();
    await setLimit(t.a, 3000, id);
    const results = await Promise.all([runNow(t.a, id), runNow(t.a, id), runNow(t.a, id)]);
    expect(results.filter((r) => "runId" in r)).toHaveLength(1);
    expect(results.filter((r) => "error" in r && r.error.includes("in progress"))).toHaveLength(2);
    expect(await statusOf(id)).toBe("active");
    await drain();
  });
});
