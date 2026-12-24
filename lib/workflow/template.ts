import { StepError, type Data } from "./node";

/** Matches {{name}}, {{order.id}}, {{items.0.title}} and {{steps.step-2.answer}}. */
const PLACEHOLDER = /\{\{\s*([\w-]+(?:\.[\w-]+)*)\s*\}\}/g;

export type StepOutput = { nodeId: string; output: Data };

/**
 * What a step can use: every earlier output merged together, where the latest value of a name wins.
 * {{steps.<id>.<name>}} reaches one step's output exactly.
 */
export function buildData(earlier: StepOutput[]): Data {
  const data: Data = Object.assign({}, ...earlier.map((s) => s.output));
  data.steps = Object.fromEntries(earlier.map((s) => [s.nodeId, s.output]));
  return data;
}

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

type RenderOptions = { escape?: (value: string) => string; missing?: "error" | "empty" };

export function render(text: string, data: Data, { escape = (v) => v, missing = "error" }: RenderOptions = {}): string {
  return text.replace(PLACEHOLDER, (_, path: string) => {
    const value = lookup(data, path);
    if (value === undefined && missing === "error") {
      throw new StepError(`There is no “${path}” in the data from earlier steps.`);
    }
    return escape(toText(value));
  });
}

/** Like render, but a text that is only one placeholder keeps its type: numbers stay numbers, lists stay lists. */
export function renderValue(text: string, data: Data): unknown {
  const only = new RegExp(`^${PLACEHOLDER.source}$`).exec(text.trim());
  if (!only) return render(text, data);
  render(text, data); // reports a missing value
  return lookup(data, only[1]!);
}

/** Fills in the texts inside parsed JSON. Values can never break out of the JSON around them. */
export function renderJson(value: unknown, data: Data): unknown {
  if (typeof value === "string") return renderValue(value, data);
  if (Array.isArray(value)) return value.map((v) => renderJson(v, data));
  if (typeof value === "object" && value !== null) {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, renderJson(v, data)]));
  }
  return value;
}

/** The names used anywhere in a step's settings. */
export function references(config: unknown): string[] {
  return [...JSON.stringify(config ?? null).matchAll(PLACEHOLDER)].map((m) => m[1]!);
}
