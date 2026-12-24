import { z } from "zod";
import { defineNode } from "../node";

/** The web address is created when the automation is published. */
export const triggerWebhook = defineNode({
  type: "trigger.webhook", version: 1, name: "Webhook", category: "Triggers",
  description: "Starts when another app sends data.",
  schema: z.strictObject({}),
  fields: [],
  defaults: {},
  sideEffect: () => null,
  pure: true,
  fixture: { config: {}, data: { name: "Sam Lee", email: "sam@example.com", message: "Where is my order?" } },
  mock: () => ({ name: "Sam Lee", email: "sam@example.com", message: "Where is my order?" }),
  execute: (_, { data }) => ({ kind: "done", output: data }),
});
