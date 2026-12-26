import { describe, expect, it } from "vitest";
import { admin } from "../accounts/helpers";
import { drain, start, build, http, status, t, worker } from "../runs/helpers";
import { getAutomation, listAutomations } from "@/lib/automations/store";
import { getFix } from "@/lib/fixes/store";
import { startTest } from "@/lib/runs/start";
import { getRun, retryRun } from "@/lib/runs/store";
import { listFindable } from "@/lib/search";
import { getRetention, setRetention } from "@/lib/team/retention";
import { copyTemplate, getTemplate, listTemplates } from "@/lib/templates/store";
import { cleanUp } from "@/worker/cleanup";

describe("templates", () => {
  it("can all be copied and tested with sample data", async () => {
    const templates = await listTemplates(t.a);
    expect(templates).toHaveLength(6);
    for (const { slug, name } of templates) {
      const view = (await getTemplate(t.a, slug))!;
      expect(view.accounts.length, slug).toBeGreaterThan(0);
      const id = (await copyTemplate(t.a, slug, "Asia/Karachi"))!;
      const copy = (await getAutomation(t.a, id))!;
      expect(copy).toMatchObject({ name, status: "draft" });
      expect(copy.draft.graph.settings.timezone).toBe("Asia/Karachi");
      expect(await startTest(t.a, { workflowId: id, mode: "live", payload: {} }), slug).toHaveProperty("error"); // accounts are missing
    }
  });
  it("makes a copy of its own", async () => {
    const id = (await copyTemplate(t.a, "scheduled-report", "nowhere"))!;
    const { draft } = (await getAutomation(t.a, id))!;
    expect(draft.graph.nodes[0]!.config.timezone).toBe("UTC");
    expect((await listAutomations(t.b)).map((a) => a.id)).not.toContain(id);
    expect(await copyTemplate(t.a, "nope", "UTC")).toBeNull();
    expect(await getTemplate(t.a, "nope")).toBeNull();
  });
  it("shows whether an account is connected", async () => {
    await admin`insert into workspace_connections (workspace_id, connector_key, name) values (${t.a.workspaceId}, 'google', 'Mail')`;
    expect((await getTemplate(t.a, "support-reply"))!.accounts).toMatchObject([{ connector: "google", connected: true }]);
    expect((await getTemplate(t.b, "support-reply"))!.accounts).toMatchObject([{ connector: "google", connected: false }]);
  });
});

it("finds only what is in the workspace", async () => {
  const id = (await copyTemplate(t.a, "form-to-crm", "UTC"))!;
  expect((await listFindable(t.a)).map((f) => f.id)).toContain(id);
  expect((await listFindable(t.b)).map((f) => f.id)).not.toContain(id);
});

describe("old runs", () => {
  let hour = Date.now();
  const clean = () => cleanUp(worker, (hour += 2 * 60 * 60 * 1000));
  const age = (id: string, days: number) => admin`update execution_runs set finished_at = now() - make_interval(days => ${days}) where id = ${id}`;
  async function failed() {
    t.reply = () => ({ status: 400, body: "no" });
    const id = await start(build(["trigger.webhook", {}], http("POST")), "live", { note: "private words" });
    await drain();
    expect(await status(id)).toBe("failed");
    return id;
  }
  it("lose their details first and then disappear", async () => {
    const [old, recent] = [await failed(), await failed()];
    await age(old, 8); await age(recent, 6);
    await clean();
    const run = (await getRun(t.a, old))!;
    expect(run).toMatchObject({ dataDeleted: true, retryable: false, logs: [] });
    expect(JSON.stringify(run)).not.toContain("private words");
    expect(await admin`select 1 from incoming_events e join execution_runs r on r.event_id = e.id where r.id = ${old} and e.payload <> '{}'`).toHaveLength(0);
    expect(await retryRun(t.a, old)).toBe(false);
    expect(await getFix(t.a, old)).toBeNull();
    expect(JSON.stringify(await getRun(t.a, recent))).toContain("private words");
    await age(old, 31);
    await clean();
    expect(await getRun(t.a, old)).toBeNull();
    expect((await admin`select 1 from usage_events where run_id = ${old}`).length).toBeGreaterThan(0);
  });
  it("follow the choice of their own workspace", async () => {
    expect(await getRetention(t.b)).toEqual({ data: 7, history: 30 });
    await setRetention(t.a, { data: 90, history: 365 });
    expect(await getRetention(t.b)).toEqual({ data: 7, history: 30 });
    const id = await failed();
    await age(id, 60);
    await clean();
    expect(await getRun(t.a, id)).toMatchObject({ dataDeleted: false });
  });
  it("are kept while they still run", async () => {
    const id = await start(build(["logic.delay", { amount: 5, unit: "days" }]), "live");
    await drain();
    await admin`update execution_runs set created_at = now() - interval '100 days', started_at = now() - interval '100 days' where id = ${id}`;
    await clean();
    expect(await getRun(t.a, id)).toMatchObject({ dataDeleted: false, active: true });
  });
});
