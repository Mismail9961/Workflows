import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { readTemplates } from "@/lib/db/seed";

const catalog = readFileSync("db/seed/002_catalog.sql", "utf8");
type Graph = { trigger: { nodeId: string }; nodes: { id: string; type: string }[]; edges: { source: string; target: string }[] };

describe("starter templates", () => {
  const templates = readTemplates();

  it("has six", () => expect(templates).toHaveLength(6));

  it.each(templates)("$slug only uses known steps and connects them", (template) => {
    const graph = template.graph as unknown as Graph;
    const ids = new Set(graph.nodes.map((n) => n.id));
    expect(ids.has(graph.trigger.nodeId)).toBe(true);
    for (const node of graph.nodes) expect(catalog).toContain(`('${node.type}', 1,`);
    for (const edge of graph.edges) expect(ids.has(edge.source) && ids.has(edge.target)).toBe(true);
  });
});
