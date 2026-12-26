import type { Tx } from "@/lib/orchestrator/types";
import { AiError, type Usage } from "./types";

/** The free plan is shared by everyone here, so one workspace may not use it all. */
const DAILY_CALLS = 200;
const PRICE_VERSION = 1; // AI prices; version 1: the free plan, everything costs 0

export async function checkAllowance(tx: Tx, workspaceId: string) {
  const [used] = await tx`select count(*)::int as n from ai_usage_ledger where workspace_id = ${workspaceId} and created_at > now() - interval '1 day'`;
  if (used!.n >= DAILY_CALLS) throw new AiError("setup", `This workspace used its ${DAILY_CALLS} AI answers for today. Try again tomorrow.`);
}

export async function recordUsage(tx: Tx, workspaceId: string, u: Usage, from: { sessionId?: string; runId?: string }) {
  await tx`insert into ai_usage_ledger (workspace_id, session_id, run_id, provider, model, input_tokens, output_tokens, cost_micros, price_version)
    values (${workspaceId}, ${from.sessionId ?? null}, ${from.runId ?? null}, ${u.provider}, ${u.model}, ${u.inputTokens}, ${u.outputTokens}, ${u.costMicros}, ${PRICE_VERSION})`;
  // What a run uses is charged with its step.
  if (u.costMicros > 0 && !from.runId) {
    await tx`insert into usage_events (workspace_id, kind, quantity, cost_micros, price_version) values (${workspaceId}, 'ai', 1, ${u.costMicros}, ${PRICE_VERSION})`;
  }
}
