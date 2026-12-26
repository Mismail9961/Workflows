import { beforeEach, describe, expect, it } from "vitest";
import { admin } from "../accounts/helpers";
import { t } from "../runs/helpers";
import type { AiProvider } from "@/lib/ai/types";
import { AiError } from "@/lib/ai/types";
import { getAutomation } from "@/lib/automations/store";
import { build, getChat, listChats, makePlan, sendMessage, startChat } from "@/lib/builder/store";

const usage = { provider: "fake", model: "m", inputTokens: 1, outputTokens: 1, costMicros: 0 };
let replies: unknown[] = [];
const ai: AiProvider = {
  models: { fast: ["m"], smart: ["m"] },
  generate: async () => {
    const next = await replies.shift();
    if (next === undefined) throw new Error("The AI was asked more often than expected.");
    if (next instanceof Error) throw next;
    return { text: JSON.stringify(next), usage };
  },
};
const turn = (answer: string) => ({ reply: "Which channel?", checklist: [{ label: "Channel", kind: "required", answer }] });
const plan = (approvals: string[] = []) => ({ title: "Hello", steps: ["Say hello"], approvals, accounts: ["Slack"], onFailure: "It stops", assumptions: [] });
const start = { key: "start", type: "trigger.manual", label: "Start", config: {}, after: [] };
const post = (from: string) => ({ key: "post", type: "slack.message", label: "Post", config: { channel: "#a", text: "Hello" }, after: [{ step: from, path: "out" }] });
const blueprint = (...steps: object[]) => ({ name: "Hello", timezone: "UTC", exampleData: {}, steps });
const approve = { key: "ok", type: "approval", label: "Ok", config: { message: "Post it?" }, after: [{ step: "start", path: "out" }] };

const chatWith = async (...next: unknown[]) => { replies = next; return startChat(t.a, "UTC"); };
const planned = async (approvals: string[] = []) => {
  const id = await chatWith(turn("#a"), plan(approvals));
  await sendMessage(t.a, id, "post hello", ai);
  await makePlan(t.a, id, null, ai);
  return id;
};
beforeEach(() => { replies = []; });

describe("building by chatting", () => {
  it("goes from a message to a plan to an automation, once", async () => {
    const id = await chatWith(turn(""), turn("#a"), plan(), blueprint(start, post("start")));
    expect((await sendMessage(t.a, id, "post hello in Slack", ai)).ready).toBe(false);
    await expect(makePlan(t.a, id, null, ai)).rejects.toThrow("required questions");
    expect((await sendMessage(t.a, id, "#a", ai)).ready).toBe(true);
    await expect(build(t.a, id, ai)).rejects.toThrow("Review the plan");
    expect((await makePlan(t.a, id, null, ai)).plan?.title).toBe("Hello");
    const automation = await build(t.a, id, ai);
    expect((await getAutomation(t.a, automation))!.draft.graph.nodes.map((n) => n.type)).toEqual(["trigger.manual", "slack.message"]);
    expect(await build(t.a, id, ai)).toBe(automation);
    expect((await admin`select count(*)::int as n from ai_usage_ledger where session_id = ${id}`)[0]!.n).toBe(4);
    expect((await listChats(t.a)).map((c) => c.id)).not.toContain(id);
  });
  it("keeps the message when the AI is busy, and can answer it later", async () => {
    const id = await chatWith(new AiError("busy", "Busy"), turn("#a"));
    await expect(sendMessage(t.a, id, "post hello", ai)).rejects.toThrow("Busy");
    expect(await getChat(t.a, id)).toMatchObject({ unanswered: true, messages: [{ content: "post hello" }] });
    expect((await sendMessage(t.a, id, null, ai)).messages).toHaveLength(2);
  });
  it("never saves a key someone typed", async () => {
    const id = await chatWith(turn(""));
    await sendMessage(t.a, id, "use sk-ant-abcdefghijklmnop", ai);
    expect(JSON.stringify(await getChat(t.a, id))).not.toContain("abcdefghijklmnop");
  });
  it("throws the plan away when the answers change", async () => {
    const id = await planned();
    replies = [turn("#b")];
    expect((await sendMessage(t.a, id, "use #b", ai)).plan).toBeNull();
  });
  it("answers one message at a time", async () => {
    let finish!: (v: unknown) => void;
    const id = await chatWith(new Promise((r) => { finish = r; }));
    const first = sendMessage(t.a, id, "one", ai);
    await expect.poll(async () => (await getChat(t.a, id))?.messages.length).toBe(1);
    await expect(sendMessage(t.a, id, "two", ai)).rejects.toThrow("still working");
    finish(turn(""));
    expect((await first).messages).toHaveLength(2);
  });
  it("sends mistakes back, and refuses to build without a promised approval", async () => {
    const id = await planned(["You check the message"]);
    replies = [blueprint(start, post("start")), blueprint(start, approve, post("ok"))];
    expect((await getAutomation(t.a, await build(t.a, id, ai)))!.draft.graph.nodes).toHaveLength(3);
    const other = await planned(["You check the message"]);
    replies = Array(3).fill(blueprint(start, post("start")));
    await expect(build(t.a, other, ai)).rejects.toThrow("could not build");
  });
  it("stops at the daily limit", async () => {
    const id = await startChat(t.b, "UTC");
    await admin`insert into ai_usage_ledger (workspace_id, provider, model, input_tokens, output_tokens, cost_micros, price_version)
      select ${t.b.workspaceId}, 'fake', 'm', 1, 1, 0, 1 from generate_series(1, 200)`;
    await expect(sendMessage(t.b, id, "hello", ai)).rejects.toThrow("200 AI answers");
  });
});

describe("who can see a conversation", () => {
  it("is hidden from other workspaces and from teammates", async () => {
    const id = await planned();
    const teammate = { ...t.a, userId: t.b.userId };
    for (const other of [t.b, teammate]) {
      expect(await getChat(other, id)).toBeNull();
      expect((await listChats(other)).map((c) => c.id)).not.toContain(id);
    }
    // The other workspace is at its limit after the test above, so only the row counts here.
    await admin`delete from ai_usage_ledger where workspace_id = ${t.b.workspaceId}`;
    for (const other of [t.b, teammate]) {
      await expect(sendMessage(other, id, "hi", ai)).rejects.toThrow(AiError);
      await expect(makePlan(other, id, "change it", ai)).rejects.toThrow(AiError);
      await expect(build(other, id, ai)).rejects.toThrow(AiError);
    }
    expect((await getChat(t.a, id))!.messages).toHaveLength(2);
  });
});
