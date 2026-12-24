import { safeFetch } from "@/lib/net/safe-fetch";
import { StepError, type Data, type StepContext } from "@/lib/workflow/node";

/** What a live step may use, plus what it cost. Tests pass their own. */
export type Services = (data: Data, timeoutMs: number) => { context: StepContext; costMicros: () => number };

export const liveServices: Services = (data, timeoutMs) => ({
  context: {
    data,
    http: (request) => safeFetch(request, { timeoutMs: Math.min(timeoutMs, 30_000) }),
    // TODO(step 7): lib/ai/gateway.ts, which also reports the cost.
    ai: async () => { throw new StepError("AI steps cannot run live yet. Use a mock run."); },
    // TODO(step 8): decrypt the connection, and hide its values if a service echoes them back.
    authHeaders: async () => { throw new StepError("Accounts cannot be connected yet. Use a mock run."); },
  },
  costMicros: () => 0,
});
