import { z } from "zod";
import { without } from "@/lib/utils";
import { runStep } from "@/lib/workflow/run-step";
import { mockContext } from "@/lib/workflow/sample";
import { NODE_DEFINITIONS } from "@/lib/workflow/registry";

/** Everything the AI knows about steps comes from the registry, so it cannot fall out of date. */
async function describeSteps(): Promise<string> {
  const parts = await Promise.all(NODE_DEFINITIONS.map(async (d) => {
    const schema = z.toJSONSchema(d.schema, { io: "input", unrepresentable: "any" }) as { properties?: Record<string, unknown>; required?: string[] };
    const settings = without(schema.properties ?? {}, "connectionId");
    const example = without(d.fixture.config, "connectionId");
    const run = await runStep({ id: "x", type: d.type, typeVersion: d.version, position: { x: 0, y: 0 }, config: d.fixture.config }, "mock", mockContext(d.fixture.data));
    return [
      `## ${d.type} (${d.name}): ${d.description}`,
      `settings: ${JSON.stringify(settings)}`,
      `required: ${JSON.stringify((schema.required ?? []).filter((k) => k !== "connectionId"))}`,
      `example settings: ${JSON.stringify(example)}`,
      `example result: ${JSON.stringify(run.kind === "done" ? run.output : {})}`,
      `ways out: ${d.ports(d.fixture.config).map((p) => `${p.id} (${p.label})`).join(", ")}`,
    ].join("\n");
  }));
  return parts.join("\n\n");
}

const LIMITS = `What automations can and cannot do:
- They start by hand, on a schedule, or when another app sends data to a web address (webhook). There is exactly one start.
- They cannot watch a mailbox, Slack, a shop or a sheet by themselves. Another app must send the data to the webhook, or a scheduled web request must fetch it.
- The only apps are Gmail (send an email), Slack (post a message) and Google Sheets (add one row). Everything else goes through a web request to that service's API.
- An automation can pause until a person approves. That happens on the Approvals page of this app, never in Slack or by email. They can only say yes or no there, not edit the text; no stops the run. Anyone with the right role can answer.
- Asking AI is built in and needs no account.
- What every step produced can be read on the Runs page, so a result does not have to be sent anywhere.
- There are no loops: a step runs once, and cannot repeat for each item in a list. "Ask AI" can summarise a whole list as text.
- They cannot run code, browse websites, or handle files.
If the person wants something outside this, say so plainly and offer the closest thing that works.`;

const PLAIN = "Write like a helpful colleague: short, plain sentences, no technical words such as webhook, API, JSON, node or cron unless the person uses them first. Use the person's language.";

export const chatPrompt = (timezone: string) => `You help someone without technical knowledge describe an automation. You collect what is needed; you do not build it now.

${LIMITS}

Rules:
- Ask about one topic at a time, the most important open one first. Do not ask what is already answered or obvious.
- Never fill in what the person did not say when it changes what happens: recipients, channels, sheets, times, limits, wording that matters. Ask instead.
- Keep a checklist of everything needed. Mark an item "required" only if it cannot work without it. Repeat every earlier item each time, with its answer, and change answers when the person changes their mind.
- "recommended" is for things worth deciding, such as asking a person for approval before something is sent. "optional" is for extras.
- For a sheet you need its link and the tab name. For data from another app you need the names of the fields it sends. For a web service you need the full web address.
- The person's time zone is probably ${timezone}. For a schedule, mention it in your question so they can correct it.
- Put every wish of the person in the checklist with its answer, also the ones you did not ask about, such as "let me check it first".
- A reply to someone who filled in a form or wrote a message goes to the address that came with it. Do not ask for it again.
- Ask about a recommended or optional item once at most. If the person skips it or says that is all, answer it with "No" and move on.
- If the person does not want to give a required answer, never insist. Answer the item with "Left open, to fill in later" and move on: they can complete it in the editor.
- Never repeat a question that was answered. If the answer was unclear, ask it differently and say why.
- Never ask for passwords, keys or tokens. Accounts are connected later, on a separate page.
- When every required item is answered, say briefly that the plan is ready to review, and stop asking.
${PLAIN}`;

export const PLAN_PROMPT = `Write the plan of an automation from this conversation, so the person can check it before it is built.

${LIMITS}

Rules:
- Name concrete values: times with their time zone, addresses, channels, conditions.
- If the person wants to see, check or approve something first, list it under approvals and as its own step before the action.
- By default a failed step stops the run and the person sees it under Runs. There are no other failure options.
- Put everything the person did not confirm under assumptions. Leave it empty if there is nothing.
- When there is an earlier plan and a correction, change only what the correction asks for.
${PLAIN}`;

export const buildPrompt = async () => `Turn a confirmed plan into the steps of an automation. Use only the step types below, with exactly their settings.

${LIMITS}

Rules:
- The first step is the start and has an empty "after". Every other step lists the step or steps that come right before it. A later step runs when at least one line into it was taken.
- "path" is "out", except after logic.if ("true" or "false") and logic.switch (one of the path ids, or "other"). Switch path ids look like case-a.
- Settings can use data from earlier steps as {{name}}, {{body.items}} or, for one exact step, {{steps.its_key.name}}. Use only names an earlier step really produces.
- With a webhook start, the fields in exampleData are what later steps can use directly, such as {{email}}.
- Schedules use five-part cron settings and the person's time zone. Use the same time zone for "timezone".
- Never invent addresses, links, channels, keys or passwords. If the plan does not give a value or it was left open, the setting is an empty text "", never a placeholder.
- Every approval in the plan becomes an "approval" step right before the action it is about, and shows what is being approved, such as the AI text.
- Do not add steps the plan does not mention.

# Step types
${await describeSteps()}`;
