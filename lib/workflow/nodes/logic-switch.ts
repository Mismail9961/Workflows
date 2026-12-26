import { z } from "zod";
import { defineNode, type Port } from "../node";
import { render } from "../template";

const OTHER: Port = { id: "other", label: "Anything else" };

/** Each path keeps its own id, so removing one does not reconnect the others. */
const caseSchema = z.strictObject({
  id: z.string().regex(/^case-[a-z0-9]{1,20}$/),
  value: z.string().trim().min(1, "Enter a value for every path.").max(200),
});

export const logicSwitch = defineNode({
  type: "logic.switch", version: 1, name: "Switch", category: "Logic",
  description: "Takes one of several paths.",
  schema: z.strictObject({
    value: z.string("Enter what to check.").trim().min(1, "Enter what to check, such as {{category}}.").max(2000),
    cases: z.array(caseSchema, "Add at least one path.").min(1, "Add at least one path.").max(10, "Use at most 10 paths.")
      .refine((all) => new Set(all.map((c) => c.id)).size === all.length, "Two paths have the same id.")
      .refine((all) => new Set(all.map((c) => c.value.toLowerCase())).size === all.length, "Two paths have the same value."),
  }),
  fields: [
    { key: "value", kind: "text", label: "Check", placeholder: "{{category}}" },
    { key: "cases", kind: "cases", label: "Paths", hint: "One path for each value. Anything else takes the last path." },
  ],
  defaults: { value: "", cases: [{ id: "case-1", value: "" }] },
  ports(config) {
    const cases = Array.isArray(config.cases) ? config.cases : [];
    const ports = cases.filter((c) => typeof c?.id === "string").map((c) => ({ id: c.id, label: String(c.value || "New path") }));
    return [...ports, OTHER];
  },
  sideEffect: () => null,
  pure: true,
  fixture: { config: { value: "{{category}}", cases: [{ id: "case-1", value: "Sales" }, { id: "case-2", value: "Support" }] }, data: { category: "support" } },
  mock: () => ({}),
  execute(config, { data }) {
    const value = render(config.value, data, { missing: "empty" }).trim().toLowerCase();
    const match = config.cases.find((c) => c.value.toLowerCase() === value);
    return { kind: "done", output: {}, port: match?.id ?? OTHER.id };
  },
});
