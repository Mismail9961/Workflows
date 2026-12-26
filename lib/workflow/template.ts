import { StepError, type Data } from "./node";

/** Most text one step may produce. Without it, repeating a large value many times could exhaust the worker's memory. */
const MAX_TEXT = 5_000_000;
export type Budget = { left: number };
export const newBudget = (): Budget => ({ left: MAX_TEXT });

/** Matches {{name}}, {{order.id}}, {{items.0.title}} and {{steps.step-2.answer}}. */
const PLACEHOLDER = /\{\{\s*([\w-]+(?:\.[\w-]+)*)\s*\}\}/g;

export type StepOutput = { nodeId: string; output: Data };

/**
 * What a step can use: every earlier output merged together, where the latest value of a name wins.
 * {{steps.<id>.<name>}} reaches one step's output exactly. Testing a single step passes "steps" in as data.
 */
export function buildData(earlier: StepOutput[]): Data {
  const data: Data = Object.assign({}, ...earlier.map((s) => s.output));
  data.steps = { ...(isObject(data.steps) ? data.steps : {}), ...Object.fromEntries(earlier.map((s) => [s.nodeId, s.output])) };
  return data;
}

const isObject = (value: unknown): value is Data => typeof value === "object" && value !== null && !Array.isArray(value);

/** Undefined when missing. Own properties only, so {{constructor}} finds nothing. */
export function lookup(data: Data, path: string): unknown {
  let value: unknown = data;
  for (const key of path.split(".")) {
    if (typeof value !== "object" || value === null || !Object.hasOwn(value, key)) return undefined;
    value = (value as Data)[key];
  }
  return value;
}

export const toText = (value: unknown): string =>
  value === null || value === undefined ? "" : typeof value === "object" ? JSON.stringify(value) : String(value);

type RenderOptions = { escape?: (value: string) => string; missing?: "error" | "empty"; budget?: Budget };

export function render(text: string, data: Data, { escape = (v) => v, missing = "error", budget = newBudget() }: RenderOptions = {}): string {
  return text.replace(PLACEHOLDER, (_, path: string) => {
    const value = lookup(data, path);
    if (value === undefined && missing === "error") {
      throw new StepError(`There is no “${path}” in the data from earlier steps.`);
    }
    const result = escape(toText(value));
    budget.left -= result.length;
    if (budget.left < 0) throw new StepError("This step puts too much text together. Use fewer or smaller values.");
    return result;
  });
}

/** Like render, but a text that is only one placeholder keeps its type: numbers stay numbers, lists stay lists. */
export function renderValue(text: string, data: Data, budget = newBudget()): unknown {
  const only = new RegExp(`^${PLACEHOLDER.source}$`).exec(text.trim());
  if (!only) return render(text, data, { budget });
  render(text, data, { budget }); // reports a missing or too large value
  return lookup(data, only[1]!);
}

/** Fills in the texts inside parsed JSON. Values can never break out of the JSON around them. */
export function renderJson(value: unknown, data: Data, budget = newBudget()): unknown {
  if (typeof value === "string") return renderValue(value, data, budget);
  if (Array.isArray(value)) return value.map((v) => renderJson(v, data, budget));
  if (typeof value === "object" && value !== null) {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, renderJson(v, data, budget)]));
  }
  return value;
}

/** The names used anywhere in a step's settings. */
export function references(config: unknown): string[] {
  return [...JSON.stringify(config ?? null).matchAll(PLACEHOLDER)].map((m) => m[1]!);
}
