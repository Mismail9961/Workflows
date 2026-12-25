import { describe, expect, it } from "vitest";
import { compile } from "@/lib/builder/compile";
import { buildPrompt } from "@/lib/builder/prompts";
import type { Blueprint } from "@/lib/builder/schemas";
import { NODE_DEFINITIONS } from "@/lib/workflow/registry";
import { validateGraph } from "@/lib/workflow/validate";

const after = (step: string, path = "out") => [{ step, path }];
const example: Blueprint = {
  name: "Reply", timezone: "Asia/Karachi", exampleData: { email: "sam@example.com", message: "Hello" },
  steps: [
    { key: "form", type: "trigger.webhook", label: "Form", config: {}, after: [] },
    { key: "write", type: "ai.model", label: "Write", config: { prompt: "Answer {{message}}", saveAs: "draft" }, after: after("form") },
    { key: "check", type: "approval", label: "Check", config: { message: "Send {{steps.write.draft}}?" }, after: after("write") },
    { key: "mail", type: "gmail.send", label: "Mail", config: { to: "{{email}}", subject: "Hi", body: "{{draft}}", connectionId: "made-up" }, after: after("check") },
  ],
};
const withStep = (i: number, change: Partial<Blueprint["steps"][number]>) => ({ ...example, steps: example.steps.map((s, n) => (n === i ? { ...s, ...change } : s)) });

describe("turning the AI's proposal into an automation", () => {
  it("sets ids, accounts and example data itself", async () => {
    const { graph, problems } = await compile(example);
    expect(problems).toEqual([]);
    expect(graph!.nodes.map((n) => n.id)).toEqual(["step-1", "step-2", "step-3", "step-4"]);
    expect(graph!.nodes[3]!.config.connectionId).toBe("");
    expect(graph!.nodes[2]!.config.message).toBe("Send {{steps.step-2.draft}}?");
    expect(JSON.parse(graph!.nodes[0]!.config.sample as string)).toEqual(example.exampleData);
    expect(graph!.settings.timezone).toBe("Asia/Karachi");
  });
  it.each([
    ["an unknown step type", withStep(1, { type: "shell.run" }), "not a step type"],
    ["a line from a step that is not there", withStep(1, { after: after("ghost") }), "not a step"],
    ["the same key twice", withStep(1, { key: "form" }), "same key"],
    ["data no step produces", withStep(1, { config: { prompt: "{{phone}}", saveAs: "draft" } }), "{{phone}}"],
    ["a missing setting", withStep(3, { config: { subject: "Hi", body: "x" } }), "mail, setting to"],
    ["a wrong time zone", { ...example, timezone: "Moon/Base" }, "not a time zone"],
  ])("reports %s", async (_name, blueprint, words) => {
    expect((await compile(blueprint)).problems.join("\n")).toContain(words);
  });
  it("accepts a value that was left open, for the person to fill in", async () => {
    const { graph, problems } = await compile(withStep(3, { config: { to: "", subject: "Hi", body: "x" } }));
    expect(problems).toEqual([]);
    expect(validateGraph(graph!).some((i) => i.field === "to")).toBe(true);
  });
  it("does not let step names reach built-in object parts", async () => {
    expect((await compile(withStep(1, { config: { prompt: "{{constructor}}", saveAs: "draft" } }))).problems.join()).toContain("constructor");
  });
  it("tells the AI about every step type, but not about accounts", async () => {
    const prompt = await buildPrompt();
    for (const d of NODE_DEFINITIONS) expect(prompt).toContain(`## ${d.type} `);
    expect(prompt).not.toContain("connectionId");
  });
});
