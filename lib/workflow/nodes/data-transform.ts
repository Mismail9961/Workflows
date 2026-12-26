import { z } from "zod";
import { defineNode } from "../node";
import { newBudget, renderValue } from "../template";
import { fieldName } from "./shared";

export const dataTransform = defineNode({
  type: "data.transform", version: 1, name: "Change data", category: "Data",
  description: "Renames and reshapes fields.",
  schema: z.strictObject({
    fields: z.record(fieldName, z.string().max(10_000), "Add at least one field.")
      .refine((f) => Object.keys(f).length > 0, "Add at least one field.")
      .refine((f) => Object.keys(f).length <= 50, "Use at most 50 fields."),
  }),
  fields: [{ key: "fields", kind: "pairs", label: "Fields", hint: "A new name, and the value it gets. Values can use {{ }}." }],
  defaults: { fields: {} },
  sideEffect: () => null,
  pure: true,
  fixture: { config: { fields: { customer: "{{name}}", total: "{{order.total}}", note: "Order from {{name}}" } }, data: { name: "Sam Lee", order: { total: 250 } } },
  mock: () => ({}),
  execute(config, { data }) {
    const budget = newBudget();
    return { kind: "done", output: Object.fromEntries(Object.entries(config.fields).map(([name, value]) => [name, renderValue(value, data, budget)])) };
  },
});
