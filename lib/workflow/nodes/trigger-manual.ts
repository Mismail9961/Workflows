import { z } from "zod";
import { defineNode } from "../node";

export const triggerManual = defineNode({
  type: "trigger.manual", version: 1, name: "Manual start", category: "Triggers",
  description: "Starts when you press Run.",
  schema: z.strictObject({}),
  fields: [],
  defaults: {},
  sideEffect: () => null,
  pure: true,
  fixture: { config: {}, data: { startedBy: "Sam Lee" } },
  mock: () => ({ startedBy: "Sam Lee" }),
  execute: (_, { data }) => ({ kind: "done", output: data }),
});
