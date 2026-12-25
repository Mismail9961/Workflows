import { generateText } from "@/lib/ai/gateway";
import { AiError } from "@/lib/ai/types";
import { checkAllowance, recordUsage } from "@/lib/ai/usage";
import { markBroken, openLogin, type Login } from "@/lib/connections/login";
import { isEndedLogin, isOAuthProvider } from "@/lib/connections/providers";
import { ConnectionError } from "@/lib/connections/types";
import { hostAllowed, safeFetch } from "@/lib/net/safe-fetch";
import type { Tx } from "@/lib/orchestrator/types";
import { hideValue } from "@/lib/security/redact";
import { StepError, type Connector, type Data, type StepContext } from "@/lib/workflow/node";

const AI_STEP = "You are one step in an automation. Do what the text asks and answer with the result only: no introduction, no explanation, no Markdown.";

/** What a live step may use, plus what it cost. Tests pass their own. */
export type Access = { workspaceId: string; runId: string; connector?: Connector; db: <T>(run: (tx: Tx) => Promise<T>) => Promise<T> };
export type Services = (data: Data, timeoutMs: number, access: Access) => { context: StepContext; costMicros: () => number };

export const liveServices: Services = (data, timeoutMs, { workspaceId, runId, connector, db }) => {
  let cost = 0;
  let login: Login & { id: string } | undefined;
  return { costMicros: () => cost, context: {
    data,
    http: async (request) => {
      if (login && !request.url.toLowerCase().startsWith("https://")) throw new StepError("Accounts can only be used with addresses that start with https://.");
      const outside = login && !hostAllowed(new URL(request.url).hostname.toLowerCase(), login.hosts);
      if (outside) throw new StepError(`This account can only be used with ${login!.hosts.join(" and ")}.`);
      const reply = await safeFetch(request, { timeoutMs: Math.min(timeoutMs, 30_000), allowedHosts: login?.hosts });
      if (!login) return reply;
      const { id, secret } = login;
      if (isOAuthProvider(login.connector) && isEndedLogin(login.connector, reply)) await db((tx) => markBroken(tx, workspaceId, id));
      return { status: reply.status, body: hideValue(reply.body, secret) }; // some services repeat the key they were sent
    },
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
    authHeaders: async (id) => {
      try {
        const opened = await openLogin(db, workspaceId, id);
        if (opened.connector !== connector) throw new StepError("This account belongs to a different app. Choose another one.");
        login = { ...opened, id };
        return opened.headers;
      } catch (error) {
        throw error instanceof ConnectionError ? new StepError(error.message) : error;
      }
    },
  } };
};
