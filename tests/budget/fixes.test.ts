import { beforeEach, describe, expect, it } from "vitest";
import { admin } from "../accounts/helpers";
import { build, drain, start, t } from "../runs/helpers";
import type { AiProvider } from "@/lib/ai/types";
import { getAutomation, saveDraft } from "@/lib/automations/store";
import { applyFix, dismissFix, getFix, suggestFix } from "@/lib/fixes/store";
import { changeNode } from "@/lib/workflow/edit";

const SECRET = "https://user:abcdefghijklmnop123@files.example.com";
const config = { method: "POST", url: "https://api.example.com/entries", headers: { "X-Source": SECRET }, body: '{"amount": "{{amount}}"}', connectionId: "" };
const FIXED = '{"amount": "{{amount}}", "currency": "USD"}';
let replies: object[] = [];
let asked: string[] = [];
const ai: AiProvider = {
  models: { fast: ["m"], smart: ["m"] },
  generate: async (r) => {
    asked.push(JSON.stringify(r.messages));
    const next = replies.shift();
    if (!next) throw new Error("The AI was asked more often than expected.");
    return { text: JSON.stringify(next), usage: { provider: "fake", model: "m", inputTokens: 1, outputTokens: 1, costMicros: 0 } };
  },
};
const answer = (change: object) => ({ explanation: "It needs a currency.", canFix: true, config: { ...config, headers: { "X-Source": "https://••••••••@files.example.com" }, ...change } });
async function failed() {
  t.reply = () => ({ status: 400, body: { error: "currency is required" } });
  const runId = await start(build(["trigger.webhook", { sample: '{"amount": 5}' }], ["http.request", config, "step-1"]), "live", { amount: 5, customer: "Jane Doe" });
  await drain();
  const [run] = await admin`select workflow_id from execution_runs where id = ${runId}`;
  return { runId, workflowId: run!.workflow_id as string };
}
const settings = async (id: string) => (await getAutomation(t.a, id))!.draft.graph.nodes[1]!.config;
beforeEach(() => { replies = []; asked = []; });

describe("suggested fixes", () => {
  it("shows the change first and applies it only when approved", async () => {
    const { runId, workflowId } = await failed();
    expect(await getFix(t.a, runId)).toMatchObject({ state: "none" });
    replies = [answer({ body: FIXED, connectionId: "someone-elses" })];
    expect(await suggestFix(t.a, runId, ai)).toBeNull();
    const fix = (await getFix(t.a, runId))!;
    expect(fix).toMatchObject({ state: "ready", explanation: "It needs a currency." });
    expect(fix.lines.filter((l) => l.kind !== "same").map((l) => l.kind)).toEqual(["remove", "add"]);
    expect(JSON.stringify(fix)).not.toContain("abcdefghijklmnop");
    expect(await settings(workflowId)).toEqual(config);
    expect(await applyFix(t.a, runId, fix.id!)).toBeNull();
    expect(await settings(workflowId)).toEqual({ ...config, body: FIXED });
    expect(await getFix(t.a, runId)).toMatchObject({ state: "applied" });
    expect(await applyFix(t.a, runId, fix.id!)).toHaveProperty("error");
  });
  it("sends the AI no values and no keys", async () => {
    const { runId } = await failed();
    replies = [answer({ body: FIXED })];
    await suggestFix(t.a, runId, ai);
    expect(asked[0]).toContain("customer");
    expect(asked[0]).not.toContain("Jane Doe");
    expect(asked[0]).not.toContain("abcdefghijklmnop");
  });
  it("sends back a change that cannot work, and gives advice when there is none", async () => {
    const { runId } = await failed();
    replies = [answer({ body: '{"c": "{{currency}}"}' }), { explanation: "Ask for a currency.", canFix: false, config: {} }];
    await suggestFix(t.a, runId, ai);
    expect(asked[1]).toContain("{{currency}} is not in the data");
    const fix = (await getFix(t.a, runId))!;
    expect(fix).toMatchObject({ state: "advice", explanation: "Ask for a currency.", lines: [] });
    await dismissFix(t.a, fix.id!);
    expect(await getFix(t.a, runId)).toMatchObject({ state: "none" });
  });
  it("does not overwrite a step that was changed meanwhile", async () => {
    const { runId, workflowId } = await failed();
    replies = [answer({ body: FIXED })];
    await suggestFix(t.a, runId, ai);
    const fix = (await getFix(t.a, runId))!;
    const { draft } = (await getAutomation(t.a, workflowId))!;
    await saveDraft(t.a, workflowId, draft.revision, changeNode(draft.graph, "step-2", { config: { ...config, body: "mine" } }));
    expect(await applyFix(t.a, runId, fix.id!)).toMatchObject({ error: expect.stringContaining("changed after") });
    expect((await settings(workflowId)).body).toBe("mine");
    expect(await getFix(t.a, runId)).toMatchObject({ state: "outdated" });
  });
  it("is closed to other workspaces", async () => {
    const { runId } = await failed();
    replies = [answer({ body: FIXED })];
    await suggestFix(t.a, runId, ai);
    const fix = (await getFix(t.a, runId))!;
    expect(await getFix(t.b, runId)).toBeNull();
    expect(await suggestFix(t.b, runId, ai)).toHaveProperty("error");
    expect(await applyFix(t.b, runId, fix.id!)).toHaveProperty("error");
    await dismissFix(t.b, fix.id!);
    expect(await getFix(t.a, runId)).toMatchObject({ state: "ready" });
  });
});
