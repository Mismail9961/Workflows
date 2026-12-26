import { z } from "zod";
import { defineNode } from "../node";
import { render } from "../template";
import { required } from "./shared";

/** Approving continues to the next step; rejecting, or no answer in time, ends the run. */
export const approval = defineNode({
  type: "approval", version: 1, name: "Approval", category: "Logic",
  description: "Waits for a person to say yes.",
  schema: z.strictObject({
    message: required("Enter the question to ask.", 2000),
    expiresInHours: z.int("Enter a whole number of hours.").min(1, "Wait at least 1 hour.").max(720, "Wait at most 720 hours (30 days).").default(72),
  }),
  fields: [
    { key: "message", kind: "textarea", label: "Question", placeholder: "Send this reply to {{email}}?", hint: "People see this when they decide." },
    { key: "expiresInHours", kind: "number", label: "Hours to wait for an answer", hint: "Without an answer, the run ends." },
  ],
  defaults: { message: "", expiresInHours: 72 },
  sideEffect: () => "Asks your teammates for a real decision.",
  fixture: { config: { message: "Send this reply to {{email}}?" }, data: { email: "sam@example.com" } },
  mock: () => ({ approved: true }),
  execute: (config, { data }) => ({ kind: "approval", message: render(config.message, data), expiresInHours: config.expiresInHours }),
});
