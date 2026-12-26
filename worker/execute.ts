import { redactText, storable } from "@/lib/security/redact";
import { StepError, type StepResult } from "@/lib/workflow/node";
import { runStep } from "@/lib/workflow/run-step";
import type { Next } from "./engine";
import type { Access, Services } from "./services";

export type Outcome = { result: StepResult | StepError; elapsedMs: number; costMicros: number };

/** Runs one step within the run's remaining time and data size. Never throws. */
export async function execute(next: Next, services: Services, access: Access): Promise<Outcome> {
  const started = performance.now();
  const { context, costMicros } = services(next.data, next.remainingMs, access);
  let timer: ReturnType<typeof setTimeout> | undefined;
  const tooLong = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new StepError("This step took too long.")), next.remainingMs);
  });
  let result: StepResult | StepError;
  try {
    result = await Promise.race([runStep(next.node, next.mode, context), tooLong]);
    if (result.kind === "done") result = { ...result, output: checkSize(next, storable(result.output)) };
  } catch (error) {
    if (!(error instanceof StepError)) console.error(`Step ${next.node.type} crashed:`, redactText(error instanceof Error ? (error.stack ?? error.message) : String(error)));
    result = error instanceof StepError ? error : new StepError("Something went wrong inside this step.");
  } finally {
    clearTimeout(timer);
  }
  return { result, elapsedMs: Math.round(performance.now() - started), costMicros: costMicros() };
}

/** Data takes about four times its text size in memory, which turns the memory limit into a data limit. */
function checkSize<T>(next: Next, output: T): T {
  const limit = (next.memoryMb * 1024 * 1024) / 4;
  if (next.usedBytes + JSON.stringify(output).length > limit) throw new StepError("This run is handling too much data. Fetch less at once.");
  return output;
}
