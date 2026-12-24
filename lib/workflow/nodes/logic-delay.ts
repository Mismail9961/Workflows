import { z } from "zod";
import { defineNode } from "../node";

const SECONDS = { seconds: 1, minutes: 60, hours: 3600, days: 86_400 } as const;
type Unit = keyof typeof SECONDS;
const MAX_DAYS = 30;

export const logicDelay = defineNode({
  type: "logic.delay", version: 1, name: "Wait", category: "Logic",
  description: "Pauses before the next step.",
  schema: z.strictObject({
    amount: z.number("Enter a number.").positive("Enter a number above 0."),
    unit: z.enum(Object.keys(SECONDS) as [Unit, ...Unit[]], "Choose a unit."),
  }).refine((c) => c.amount * SECONDS[c.unit] <= MAX_DAYS * SECONDS.days, { path: ["amount"], error: `Wait at most ${MAX_DAYS} days.` }),
  fields: [
    { key: "amount", kind: "number", label: "Wait for" },
    { key: "unit", kind: "select", label: "Unit", options: Object.keys(SECONDS).map((u) => ({ value: u, label: u[0]!.toUpperCase() + u.slice(1) })) },
  ],
  defaults: { amount: 5, unit: "minutes" },
  sideEffect: () => null,
  fixture: { config: { amount: 5, unit: "minutes" }, data: {} },
  mock: () => ({}),
  execute: (config) => ({ kind: "wait", seconds: Math.ceil(config.amount * SECONDS[config.unit]) }),
});
