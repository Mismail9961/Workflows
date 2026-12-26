import { generateJson, type OnUsage } from "@/lib/ai/gateway";
import type { AiMessage, AiProvider } from "@/lib/ai/types";
import { AiError } from "@/lib/ai/types";
import type { Graph } from "@/lib/workflow/graph";
import { compile } from "./compile";
import { buildPrompt, chatPrompt, PLAN_PROMPT } from "./prompts";
import { buildSchema, planSchema, turnSchema, type ChecklistItem, type Plan } from "./schemas";

export type Talk = { messages: AiMessage[]; checklist: ChecklistItem[]; timezone: string };
type Ai = { onUsage: OnUsage; /** Only in tests. */ provider?: AiProvider };

const asText = ({ messages }: Talk) => messages.map((m) => `${m.role === "user" ? "Person" : "You"}: ${m.content}`).join("\n\n");
const listText = (items: ChecklistItem[]) => items.map((i) => `- ${i.label} (${i.kind}): ${i.answer || "not answered"}`).join("\n");

export const askNext = (talk: Talk, { onUsage, provider }: Ai) => generateJson(turnSchema, {
  tier: "fast", system: `${chatPrompt(talk.timezone)}${talk.checklist.length ? `\n\nThe checklist so far:\n${listText(talk.checklist)}` : ""}`, messages: talk.messages,
}, onUsage, provider);

export const writePlan = (talk: Talk, change: { plan: Plan; correction: string } | null, { onUsage, provider }: Ai) => generateJson(planSchema, {
  tier: "smart", system: PLAN_PROMPT,
  messages: [{
    role: "user",
    content: `Conversation:\n${asText(talk)}\n\nChecklist:\n${listText(talk.checklist)}\n\nTime zone: ${talk.timezone}${change ? `\n\nEarlier plan:\n${JSON.stringify(change.plan)}\n\nCorrection: ${change.correction}` : ""}`,
  }],
}, onUsage, provider);

const REPAIRS = 2;

/** Builds the automation, sending mistakes back to be fixed. What is still open after that is left for the editor to show. */
export async function buildGraph(talk: Talk, plan: Plan, { onUsage, provider }: Ai): Promise<Graph> {
  const system = await buildPrompt();
  const task: AiMessage = { role: "user", content: `The confirmed plan:\n${JSON.stringify(plan, null, 2)}\n\nWhat the person said:\n${listText(talk.checklist)}\n\nTime zone: ${talk.timezone}` };
  let messages = [task];
  let best: { graph: Graph; problems: number } | undefined;
  for (let attempt = 0; attempt <= REPAIRS; attempt++) {
    let blueprint;
    try {
      blueprint = await generateJson(buildSchema, { tier: "smart", system, messages, maxTokens: 16_000 }, onUsage, provider);
    } catch (error) {
      if (best) break; // a usable earlier attempt beats nothing
      throw error;
    }
    let { graph, problems } = await compile(blueprint);
    // Checked here because leaving one out would send something nobody has seen.
    if (graph && plan.approvals.length && !graph.nodes.some((n) => n.type === "approval")) {
      problems = [...problems, `The plan asks for approval (${plan.approvals.join("; ")}), but there is no approval step.`];
      graph = undefined;
    }
    if (graph && problems.length < (best?.problems ?? Infinity)) best = { graph, problems: problems.length };
    if (graph && problems.length === 0) break;
    messages = [task, { role: "assistant", content: JSON.stringify(blueprint) }, {
      role: "user", content: `This has problems:\n${problems.slice(0, 15).map((p) => `- ${p}`).join("\n")}\nSend all steps again with these fixed. If a value is missing because the plan does not give it, leave it empty.`,
    }];
  }
  if (!best) throw new AiError("answer", "The AI could not build this plan. Try making the plan simpler.");
  return best.graph;
}
