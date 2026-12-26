import { z } from "zod";
import { defineNode, type Data } from "../node";

function parseExample(text: unknown): Data | null {
  try {
    const value: unknown = JSON.parse(String(text));
    return typeof value === "object" && value !== null && !Array.isArray(value) ? (value as Data) : null;
  } catch {
    return null;
  }
}

/** The web address is created when the automation is published. */
export const triggerWebhook = defineNode({
  type: "trigger.webhook", version: 1, name: "Webhook", category: "Triggers",
  description: "Starts when another app sends data.",
  schema: z.strictObject({
    sample: z.string().max(20_000).default("").refine((v) => !v.trim() || parseExample(v), "Enter a JSON object, such as { \"name\": \"Sam\" }."),
  }),
  fields: [{ key: "sample", kind: "textarea", label: "Example data", optional: true, placeholder: '{ "email": "sam@example.com" }', hint: "Used for tests only. Copy what the other app sends." }],
  defaults: { sample: "" },
  sideEffect: () => null,
  pure: true,
  fixture: { config: {}, data: { name: "Sam Lee", email: "sam@example.com", message: "Where is my order?" } },
  mock: () => ({ name: "Sam Lee", email: "sam@example.com", message: "Where is my order?" }),
  execute: (_, { data }) => ({ kind: "done", output: data }),
});

/** What tests start with: the example on the step, or our own. */
export const webhookExample = (config: Data): Data => parseExample(config.sample) ?? triggerWebhook.fixture.data;
