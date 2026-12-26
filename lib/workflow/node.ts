import type { z } from "zod";

export type Data = Record<string, unknown>;
export type Port = { id: string; label: string };
export type Category = "Triggers" | "Apps" | "Logic" | "Data" | "AI";
export type Connector = "google" | "slack" | "http";

/** One control in a step's settings form. `key` is the name of the setting it edits. */
export type Field = { key: string; label: string; hint?: string; placeholder?: string; optional?: boolean } & (
  | { kind: "text" | "textarea" | "number" | "pairs" | "list" | "cases" }
  | { kind: "select"; options: { value: string; label: string }[] }
  | { kind: "connection"; connector: Connector }
);

export type HttpRequest = { method: string; url: string; headers?: Record<string, string>; body?: string };
/** `body` is parsed when the reply is JSON, otherwise text. */
export type HttpResponse = { status: number; body: unknown };

/** Everything a step may use from outside. The worker supplies it, so steps never touch the network or secrets directly. */
export type StepContext = {
  data: Data;
  http(request: HttpRequest): Promise<HttpResponse>;
  ai(request: { prompt: string }): Promise<string>;
  /** Login headers for a saved connection. Never put them in output, logs or errors. */
  authHeaders(connectionId: string): Promise<Record<string, string>>;
};

export type StepResult =
  | { kind: "done"; output: Data; port?: string }
  | { kind: "wait"; seconds: number }
  | { kind: "approval"; message: string; expiresInHours: number };

/**
 * A failure worth showing to people. `retryable` means trying again later may help. "safe" also means the
 * other service did nothing yet, so even sending an email again cannot send it twice.
 */
export class StepError extends Error {
  constructor(message: string, readonly retryable: boolean | "safe" = false) { super(message); }
}

type Definition<S extends z.ZodType> = {
  type: string;
  version: number;
  name: string;
  category: Category;
  description: string;
  schema: S;
  fields: Field[];
  defaults: Data;
  /** Ways out of the step. Leave out for a single "out". Reads unchecked settings, because drafts may be incomplete. */
  ports?: (config: Data) => Port[];
  connector?: Connector;
  /** What a live test really does, shown before running it. Null when it changes nothing outside. */
  sideEffect: (config: Data) => string | null;
  /** Logic steps touch nothing outside, so mock runs execute them for real. */
  pure?: boolean;
  fixture: { config: z.input<S>; data: Data };
  /** Example output for mock runs. */
  mock: (config: z.output<S>) => Data;
  execute: (config: z.output<S>, context: StepContext) => Promise<StepResult> | StepResult;
};

/** The same, with settings types erased so all steps fit in one list. Settings are checked on every call. */
export type NodeDefinition = Omit<Definition<z.ZodType>, "mock" | "execute" | "fixture" | "ports" | "pure"> & {
  pure: boolean;
  ports: (config: Data) => Port[];
  fixture: { config: Data; data: Data };
  mock: (config: unknown) => Data;
  execute: (config: unknown, context: StepContext) => Promise<StepResult>;
};

export const OUT: Port = { id: "out", label: "Next" };

export function defineNode<S extends z.ZodType>(def: Definition<S>): NodeDefinition {
  return {
    ...def,
    pure: def.pure ?? false,
    ports: def.ports ?? (() => [OUT]),
    fixture: def.fixture as { config: Data; data: Data },
    mock: (config) => def.mock(def.schema.parse(config)),
    execute: async (config, context) => def.execute(def.schema.parse(config), context),
  };
}
