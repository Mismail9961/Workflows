import { STEP_GAP, tidy } from "@/lib/workflow/edit";
import { graphSchema, isTimezone, type Graph } from "@/lib/workflow/graph";
import type { Data } from "@/lib/workflow/node";
import { findNode, isTrigger, NODE_DEFINITIONS } from "@/lib/workflow/registry";
import { sampleInput } from "@/lib/workflow/sample";
import { references } from "@/lib/workflow/template";
import { nameOf, validateGraph } from "@/lib/workflow/validate";
import type { Blueprint } from "./schemas";

export type Compiled = { /** Missing when it cannot even be shown in the editor. */ graph?: Graph; problems: string[] };

/** Turns the AI's proposal into an automation. Ids, versions, positions and accounts are set here, never by the AI. */
export async function compile(blueprint: Blueprint): Promise<Compiled> {
  const problems: string[] = [];
  const ids = new Map(blueprint.steps.map((s, i) => [s.key, `step-${i + 1}`]));
  if (ids.size !== blueprint.steps.length) return { problems: ["Two steps have the same key."] };

  const nodes = blueprint.steps.flatMap((s, i) => {
    const definition = NODE_DEFINITIONS.find((d) => d.type === s.type);
    if (!definition) {
      problems.push(`${s.key}: "${s.type}" is not a step type.`);
      return [];
    }
    const config: Data = { ...renameReferences(s.config, ids) as Data };
    if (definition.connector) config.connectionId = "";
    else delete config.connectionId;
    if (s.type === "trigger.webhook") config.sample = Object.keys(blueprint.exampleData).length ? JSON.stringify(blueprint.exampleData, null, 2) : "";
    return [{ id: ids.get(s.key)!, type: s.type, typeVersion: definition.version, label: s.label, position: { x: i * STEP_GAP.x, y: 0 }, config }];
  });
  if (problems.length) return { problems };

  const edges = blueprint.steps.flatMap((s) => s.after.flatMap(({ step, path }) => {
    const source = ids.get(step);
    if (!source) problems.push(`${s.key}: "after" names "${step}", which is not a step.`);
    return source ? [{ source, sourcePort: path || "out", target: ids.get(s.key)!, targetPort: "in" as const }] : [];
  })).map((e, i) => ({ id: `edge-${i + 1}`, ...e }));
  const start = nodes.find((n) => isTrigger(n.type)) ?? nodes[0]!;
  if (!isTimezone(blueprint.timezone)) problems.push(`"${blueprint.timezone}" is not a time zone. Use a name such as Europe/London.`);

  const parsed = graphSchema.safeParse({
    schemaVersion: "1.0", name: blueprint.name, trigger: { nodeId: start.id }, nodes, edges,
    settings: { timezone: isTimezone(blueprint.timezone) ? blueprint.timezone : "UTC" },
  });
  if (!parsed.success) return { problems: [...problems, ...parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`)] };
  const graph = tidy(parsed.data);
  return { graph, problems: [...problems, ...(await findProblems(graph, ids))] };
}

async function findProblems(graph: Graph, ids: Map<string, string>): Promise<string[]> {
  const keyOf = (id?: string) => [...ids].find(([, v]) => v === id)?.[0] ?? "automation";
  // Accounts and values left open are filled in by the person. Asking the AI for them again makes it invent some.
  const isEmpty = (nodeId?: string, field?: string) => field && graph.nodes.find((n) => n.id === nodeId)?.config[field] === "";
  const issues = validateGraph(graph).filter((i) => !isEmpty(i.nodeId, i.field));
  const problems = issues.map((i) => `${keyOf(i.nodeId)}${i.field ? `, setting ${i.field}` : ""}: ${i.message}`);
  if (issues.some((i) => i.level === "error" && i.edgeId)) return problems;
  for (const node of graph.nodes.filter((n) => !isTrigger(n.type))) {
    const input = await sampleInput(graph, node.id);
    for (const path of references(node.config)) {
      const name = path.split(".")[0]!;
      if (!Object.hasOwn(input, name)) problems.push(`${keyOf(node.id)}: no step before “${nameOf(node)}” produces {{${path}}}. Available: ${Object.keys(input).join(", ") || "nothing"}.`);
    }
  }
  return problems;
}

/** {{steps.its_key.name}} becomes {{steps.step-3.name}}. */
function renameReferences(value: unknown, ids: Map<string, string>): unknown {
  if (typeof value === "string") return value.replace(/(\{\{\s*steps\.)([\w-]+)/g, (all, before: string, key: string) => (ids.has(key) ? before + ids.get(key) : all));
  if (Array.isArray(value)) return value.map((v) => renameReferences(v, ids));
  if (typeof value !== "object" || value === null) return value;
  return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, renameReferences(v, ids)]));
}

/** Accounts the finished automation still needs, by the name of the app. */
export const accountsNeeded = (graph: Graph) => [...new Set(graph.nodes.map((n) => findNode(n.type, n.typeVersion)).flatMap((d) => (d?.connector ? [d.connector] : [])))];
