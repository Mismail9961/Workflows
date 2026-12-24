import { describe, expect, it } from "vitest";
import { readTemplates } from "@/lib/db/seed";
import { graphSchema } from "@/lib/workflow/graph";
import { findNode } from "@/lib/workflow/registry";
import { runStep } from "@/lib/workflow/run-step";
import { buildData, type StepOutput } from "@/lib/workflow/template";
import { validateGraph } from "@/lib/workflow/validate";

// What a person fills in after copying a template. Anything else missing is a mistake in the template.
const TO_FILL_IN = ["connectionId", "spreadsheetId", "channel", "to"];
const INCOMING = { name: "Sam", email: "sam@example.com", from: "sam@example.com", subject: "Hi", body: "Hello", message: "Help", issue: { body: "It broke", number: 7 } };

describe("starter templates", () => {
  const templates = readTemplates();

  it("has six", () => expect(templates).toHaveLength(6));

  it.each(templates)("$slug is complete, apart from accounts and places to send to", (template) => {
    const issues = validateGraph(graphSchema.parse(template.graph));
    expect(issues.filter((i) => !TO_FILL_IN.includes(i.field ?? ""))).toEqual([]);
  });

  it.each(templates)("$slug names the accounts it needs", (template) => {
    const used = graphSchema.parse(template.graph).nodes.map((n) => findNode(n.type, 1)!.connector).filter(Boolean);
    expect([...new Set(used)].sort()).toEqual([...template.requiredConnections].sort());
  });

  it.each(templates)("$slug only uses data that earlier steps produce", async (template) => {
    const graph = graphSchema.parse(template.graph);
    const earlier: StepOutput[] = [];
    const sent = { status: 200, body: { ok: true, id: "1" } };
    for (const node of graph.nodes) {
      for (const field of TO_FILL_IN) if (node.config[field] === "") node.config[field] = field === "to" ? "me@example.com" : "sample-value";
      const data = earlier.length ? buildData(earlier) : INCOMING;
      const result = await runStep(node, "live", { data, http: async () => sent, ai: async () => "text", authHeaders: async () => ({}) });
      earlier.push({ nodeId: node.id, output: result.kind === "done" ? result.output : {} });
    }
    expect(earlier).toHaveLength(graph.nodes.length);
  });
});
