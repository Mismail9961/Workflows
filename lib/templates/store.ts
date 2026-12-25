import type { Member } from "@/lib/auth/member";
import { createAutomation } from "@/lib/automations/store";
import { estimateRun } from "@/lib/budget/prices";
import { findApp } from "@/lib/connections/catalog";
import { listConnections } from "@/lib/connections/store";
import { dbAs } from "@/lib/db/sql";
import { money } from "@/lib/format";
import { startKind, type StartKind } from "@/lib/workflow/effects";
import { graphSchema, isTimezone, type Graph } from "@/lib/workflow/graph";
import type { Connector } from "@/lib/workflow/node";
import { findNode } from "@/lib/workflow/registry";
import { webhookExample } from "@/lib/workflow/nodes/trigger-webhook";
import { nameOf, validateGraph } from "@/lib/workflow/validate";

export type TemplateRow = { slug: string; name: string; description: string; category: string; apps: string[] };
export type TemplateView = TemplateRow & {
  start: StartKind; steps: { id: string; name: string; kind: string }[];
  accounts: { connector: Connector; name: string; reason: string; connected: boolean }[];
  /** What to fill in after copying, by step. */ toFill: string[];
  /** What another app has to send, for templates that start that way. */ example: string | null;
  sideEffects: string; usage: string; cost: string;
};

/** Written by us and the same for every workspace, so these rows are read-only. */
export async function listTemplates(member: Member): Promise<TemplateRow[]> {
  const rows = await dbAs(member, (tx) => tx`select slug, name, description, category, graph from workflow_templates order by name`);
  return rows.map((r) => ({ slug: r.slug, name: r.name, description: r.description, category: r.category, apps: appsIn(r.graph) }));
}

async function read(member: Member, slug: string) {
  const [row] = await dbAs(member, (tx) => tx`select slug, name, description, category, graph, side_effects, estimated_usage from workflow_templates where slug = ${slug}`);
  return row && { ...row, graph: graphSchema.parse(row.graph) } as typeof row & { graph: Graph };
}

export async function getTemplate(member: Member, slug: string): Promise<TemplateView | null> {
  const [t, connections] = await Promise.all([read(member, slug), listConnections(member)]);
  if (!t) return null;
  const definitionOf = (n: Graph["nodes"][number]) => findNode(n.type, n.typeVersion)!;
  const connectors = [...new Set(t.graph.nodes.flatMap((n) => definitionOf(n).connector ?? []))];
  const start = startKind(t.graph);
  return {
    slug: t.slug, name: t.name, description: t.description, category: t.category, apps: appsIn(t.graph), start,
    steps: t.graph.nodes.map((n) => ({ id: n.id, name: nameOf(n), kind: definitionOf(n).name })),
    accounts: connectors.map((connector) => ({
      connector, name: findApp(connector)!.name, connected: connections.some((c) => c.connector === connector && c.status === "connected"),
      reason: connector === "http" ? "Only if the service needs a key" : findApp(connector)!.description,
    })),
    toFill: validateGraph(t.graph).flatMap((i) => {
      const node = t.graph.nodes.find((n) => n.id === i.nodeId);
      const field = node && definitionOf(node).fields.find((f) => f.key === i.field);
      return node && field && field.kind !== "connection" ? [`${nameOf(node)}: ${field.key === "to" ? "who to send it to" : field.label.toLowerCase()}`] : [];
    }),
    example: start === "webhook" ? JSON.stringify(webhookExample(t.graph.nodes[0]!.config), null, 2) : null,
    sideEffects: t.side_effects, usage: t.estimated_usage, cost: money(estimateRun(t.graph)),
  };
}

/** Makes a draft of the workspace's own. Nothing runs, and the template never changes. */
export async function copyTemplate(member: Member, slug: string, timezone: string): Promise<string | null> {
  const t = await read(member, slug);
  if (!t) return null;
  const zone = isTimezone(timezone) ? timezone : "UTC";
  const nodes = t.graph.nodes.map((n) => (n.type === "trigger.schedule" ? { ...n, config: { ...n.config, timezone: zone } } : n));
  return createAutomation(member, t.name, { ...t.graph, name: t.name, nodes, settings: { timezone: zone } });
}

/** The kinds of steps, in order, such as Webhook, Ask AI, Slack message. */
const appsIn = (graph: Graph) => [...new Set(graph.nodes.map((n) => findNode(n.type, n.typeVersion)?.name ?? n.type))];
