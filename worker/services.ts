import { generateText } from "@/lib/ai/gateway";
import { AiError } from "@/lib/ai/types";
import { checkAllowance, recordUsage } from "@/lib/ai/usage";
import { safeFetch } from "@/lib/net/safe-fetch";
import type { Tx } from "@/lib/orchestrator/types";
import { StepError, type Data, type StepContext } from "@/lib/workflow/node";

const AI_STEP = "You are one step in an automation. Do what the text asks and answer with the result only: no introduction, no explanation, no Markdown.";

/** What a live step may use, plus what it cost. Tests pass their own. */
export type Access = { workspaceId: string; runId: string; db: <T>(run: (tx: Tx) => Promise<T>) => Promise<T> };
export type Services = (data: Data, timeoutMs: number, access: Access) => { context: StepContext; costMicros: () => number };

export const liveServices: Services = (data, timeoutMs, { workspaceId, runId, db }) => {
  let cost = 0;
  return { costMicros: () => cost, context: {
    data,
    http: (request) => safeFetch(request, { timeoutMs: Math.min(timeoutMs, 30_000) }),
    ai: async ({ prompt }) => {
      try {
        await db((tx) => checkAllowance(tx, workspaceId));
        return await generateText({ system: AI_STEP, messages: [{ role: "user", content: prompt }], tier: "fast", timeoutMs }, async (usage) => {
          cost += usage.costMicros;
          await db((tx) => recordUsage(tx, workspaceId, usage, { runId }));
        });
      } catch (error) {
        // Busy means there was no answer and nothing was used, so trying again is fine.
        throw error instanceof AiError ? new StepError(error.message, error.kind === "busy" && "safe") : error;
      }
    },
    // TODO(step 8): decrypt the connection, and hide its values if a service echoes them back.
    authHeaders: async () => { throw new StepError("Accounts cannot be connected yet. Use a mock run."); },
  } };
};
