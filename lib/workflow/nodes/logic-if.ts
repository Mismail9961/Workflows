import { z } from "zod";
import { defineNode } from "../node";
import { render } from "../template";

const OPERATORS = {
  equals: "is", not_equals: "is not", contains: "contains", not_contains: "does not contain",
  greater: "is more than", less: "is less than", is_empty: "is empty", is_not_empty: "is not empty",
} as const;
type Operator = keyof typeof OPERATORS;
const NEEDS_NO_VALUE: string[] = ["is_empty", "is_not_empty"];

/** Text is compared without regard to capitals. "More" and "less" compare numbers and are false for anything else. */
export function compare(leftText: string, operator: Operator, rightText: string): boolean {
  const [left, right] = [leftText.trim().toLowerCase(), rightText.trim().toLowerCase()];
  const numbers = left !== "" && right !== "" ? [Number(left), Number(right)] as const : [NaN, NaN] as const;
  switch (operator) {
    case "equals": return left === right;
    case "not_equals": return left !== right;
    case "contains": return left.includes(right);
    case "not_contains": return !left.includes(right);
    case "greater": return numbers[0] > numbers[1];
    case "less": return numbers[0] < numbers[1];
    case "is_empty": return left === "";
    case "is_not_empty": return left !== "";
  }
}

export const logicIf = defineNode({
  type: "logic.if", version: 1, name: "If / else", category: "Logic",
  description: "Takes one of two paths.",
  schema: z.strictObject({
    left: z.string("Enter what to check.").trim().min(1, "Enter what to check, such as {{total}}.").max(2000),
    operator: z.enum(Object.keys(OPERATORS) as [Operator, ...Operator[]], "Choose how to compare."),
    right: z.string().max(2000).default(""),
  }).refine((c) => NEEDS_NO_VALUE.includes(c.operator) || c.right.trim(), { path: ["right"], error: "Enter a value to compare with." }),
  fields: [
    { key: "left", kind: "text", label: "Check", placeholder: "{{total}}" },
    { key: "operator", kind: "select", label: "Condition", options: Object.entries(OPERATORS).map(([value, label]) => ({ value, label })) },
    { key: "right", kind: "text", label: "Value", placeholder: "100", hint: "Not used for “is empty” and “is not empty”." },
  ],
  defaults: { left: "", operator: "equals", right: "" },
  ports: () => [{ id: "true", label: "Yes" }, { id: "false", label: "No" }],
  sideEffect: () => null,
  pure: true,
  fixture: { config: { left: "{{total}}", operator: "greater", right: "100" }, data: { total: 250 } },
  mock: () => ({}),
  execute(config, { data }) {
    const matches = compare(render(config.left, data, { missing: "empty" }), config.operator, render(config.right, data, { missing: "empty" }));
    return { kind: "done", output: {}, port: matches ? "true" : "false" };
  },
});
