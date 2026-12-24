import { z } from "zod";

export const SCHEMA_VERSION = "1.0";
const idSchema = z.string().regex(/^[a-z0-9][a-z0-9-]{0,63}$/i);

export function isTimezone(value: string) {
  try {
    new Intl.DateTimeFormat("en", { timeZone: value });
    return true;
  } catch {
    return false;
  }
}

/**
 * The saved shape of an automation. Unknown keys are refused, because AI writes this too.
 * Step settings may be incomplete here: validateGraph() decides whether it can run.
 */
export const graphSchema = z.strictObject({
  schemaVersion: z.literal(SCHEMA_VERSION),
  name: z.string().trim().min(1).max(120),
  trigger: z.strictObject({ nodeId: idSchema }),
  nodes: z.array(z.strictObject({
    id: idSchema,
    type: z.string().max(60),
    typeVersion: z.int().positive(),
    /** The person's own name for the step. */
    label: z.string().trim().max(80).optional(),
    position: z.strictObject({ x: z.number(), y: z.number() }),
    config: z.record(z.string(), z.unknown()),
  })).max(100),
  edges: z.array(z.strictObject({
    id: idSchema,
    source: idSchema,
    sourcePort: z.string().max(64),
    target: idSchema,
    targetPort: z.literal("in"),
  })).max(300),
  settings: z.strictObject({ timezone: z.string().refine(isTimezone, "Choose a valid time zone.") }),
});

export type Graph = z.infer<typeof graphSchema>;
export type GraphNode = Graph["nodes"][number];
export type GraphEdge = Graph["edges"][number];
