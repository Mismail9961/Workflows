import type { Data } from "@/lib/workflow/node";

/** The typed sample data, or what is wrong with it. */
export function parseSample(text: string): { data: Data } | { error: string } {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    return { error: "The sample data is not valid JSON." };
  }
  if (typeof value !== "object" || value === null || Array.isArray(value)) return { error: "The sample data must be a JSON object, such as { \"name\": \"Sam\" }." };
  return { data: value as Data };
}
