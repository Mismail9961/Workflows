import { notify } from "@/lib/alerts/notify";
import { money } from "@/lib/format";
import type { Tx } from "@/lib/orchestrator/types";
import { StepError } from "@/lib/workflow/node";
import { chargesFor, PRICE_VERSION } from "./prices";

/** Everything in millionths of a dollar. `total` is null without a limit; for a workspace it includes credit added this month. */
export type Budget = { total: number | null; limit: number | null; spent: number; held: number; paused: boolean; warnPercent: number };
export type Scope = { ws: string; /** Leave out for the whole workspace. */ workflowId?: string };

/** The budget does not allow another run. Whoever catches this calls pauseForBudget(), because throwing undoes the transaction. */
export class BudgetStop extends StepError {
  constructor(readonly scope: Scope) { super(`This month's budget of this ${scope.workflowId ? "automation" : "workspace"} is used up, or too little is left for another run. Raise it on the Usage page, then resume.`); }
}

/** Months are counted in UTC. */
const monthStart = (tx: Tx) => tx`(date_trunc('month', now() at time zone 'utc') at time zone 'utc')`;
const budgetRow = (tx: Tx, { ws, workflowId }: Scope) => (workflowId
  ? tx`automation_budgets where workspace_id = ${ws} and workflow_id = ${workflowId}`
  : tx`workspace_budgets where workspace_id = ${ws}`);

export async function readBudget(tx: Tx, scope: Scope, lock = false): Promise<Budget> {
  const { ws, workflowId } = scope;
  const [row] = await tx`select monthly_limit_micros, warn_percent, paused_at from ${budgetRow(tx, scope)} ${lock ? tx`for update` : tx``}`;
  const only = workflowId ? tx`and workflow_id = ${workflowId}` : tx``;
  const [sums] = await tx`select
    (select coalesce(sum(cost_micros), 0) from usage_events where workspace_id = ${ws} ${only} and created_at >= ${monthStart(tx)}) as spent,
    (select coalesce(sum(h.reserved_micros), 0) from resource_reservations h join execution_runs r on r.workspace_id = h.workspace_id and r.id = h.run_id
      where h.workspace_id = ${ws} ${only} and h.status = 'held' and h.expires_at > now()) as held,
    (select coalesce(sum(amount_micros), 0) from credit_ledger where workspace_id = ${ws} and reason = 'top_up' and created_at >= ${monthStart(tx)}) as credit`;
  const limit = row ? Number(row.monthly_limit_micros) : null;
  return {
    limit, total: limit === null ? null : limit + (workflowId ? 0 : Number(sums!.credit)), spent: Number(sums!.spent), held: Number(sums!.held),
    paused: !!row?.paused_at, warnPercent: row?.warn_percent ?? 80,
  };
}

/** Sets aside the cost of a run, or refuses it. The budget rows stay locked, so runs that start together cannot overspend together. */
export async function reserve(tx: Tx, ws: string, workflowId: string, runId: string, estimate: number) {
  for (const scope of [{ ws }, { ws, workflowId }]) {
    const { total, spent, held, paused } = await readBudget(tx, scope, true);
    if (paused || (total !== null && spent + estimate > total)) throw new BudgetStop(scope);
    if (total !== null && spent + held + estimate > total) throw new StepError("Runs in progress may use up what is left of the budget. Try again when they are done.");
  }
  await tx`insert into resource_reservations (workspace_id, run_id, reserved_micros, expires_at) values (${ws}, ${runId}, ${estimate}, now() + interval '1 day')
    on conflict (workspace_id, run_id) do update set status = 'held', reserved_micros = excluded.reserved_micros, expires_at = excluded.expires_at`;
}

/** Writes down what a live step used, also when its run was cancelled meanwhile. Returns the total. */
export async function meter(tx: Tx, ws: string, runId: string, elapsedMs: number, aiMicros: number): Promise<number> {
  const charges = chargesFor(elapsedMs, aiMicros);
  for (const c of charges) {
    await tx`insert into usage_events (workspace_id, workflow_id, run_id, kind, quantity, cost_micros, price_version)
      select ${ws}, workflow_id, id, ${c.kind}, ${c.quantity}, ${c.micros}, ${PRICE_VERSION} from execution_runs where workspace_id = ${ws} and id = ${runId}`;
  }
  return charges.reduce((sum, c) => sum + c.micros, 0);
}

/** Stops new runs. Safe to repeat: it also catches automations that went live at the same moment. Runs in progress go on. */
export async function pauseForBudget(tx: Tx, scope: Scope) {
  const { ws, workflowId } = scope;
  const [row] = await tx`select paused_at from ${budgetRow(tx, scope)} for update`;
  if (!row) return;
  const only = workflowId ? tx`and id = ${workflowId}` : tx``;
  const trigger = workflowId ? tx`and workflow_id = ${workflowId}` : tx``;
  await tx`update workflows set status = 'budget_paused' where workspace_id = ${ws} ${only} and status = 'active'`;
  await tx`update webhook_endpoints set active = false where workspace_id = ${ws} ${trigger} and active`;
  await tx`update schedules set active = false where workspace_id = ${ws} ${trigger} and active`;
  if (row.paused_at) return;
  await (workflowId
    ? tx`update automation_budgets set paused_at = now() where workspace_id = ${ws} and workflow_id = ${workflowId}`
    : tx`update workspace_budgets set paused_at = now() where workspace_id = ${ws}`);
  const what = await nameOf(tx, scope);
  await notify(tx, { ws, kind: "paused", subject: workflowId ?? ws, link: "/usage", title: workflowId ? `${what} is paused` : "All automations are paused", body: `${workflowId ? "Its" : "The workspace's"} budget for this month is used up, or too little is left for another run. Raise the limit${workflowId ? "" : " or add credit"}, then resume.` });
}

/** Call after spending. Warns once a month near the limit and stops at it. */
export async function checkBudgets(tx: Tx, ws: string, workflowId?: string) {
  for (const scope of workflowId ? [{ ws }, { ws, workflowId }] : [{ ws }]) {
    const { total, spent, paused, warnPercent } = await readBudget(tx, scope);
    if (total === null || paused) continue;
    if (spent >= total) { await pauseForBudget(tx, scope); continue; }
    if (spent < (total * warnPercent) / 100) continue;
    const [first] = scope.workflowId
      ? await tx`update automation_budgets set warned_at = now() where workspace_id = ${ws} and workflow_id = ${scope.workflowId} and (warned_at is null or warned_at < ${monthStart(tx)}) returning 1`
      : await tx`update workspace_budgets set warned_at = now() where workspace_id = ${ws} and (warned_at is null or warned_at < ${monthStart(tx)}) returning 1`;
    if (first) await notify(tx, { ws, kind: "budget", subject: scope.workflowId ?? ws, link: "/usage", title: `${await nameOf(tx, scope)} used ${Math.floor((spent / total) * 100)}% of its budget`, body: `${money(spent)} of ${money(total)} this month. New runs stop at the limit.` });
  }
}

async function nameOf(tx: Tx, { ws, workflowId }: Scope): Promise<string> {
  if (!workflowId) return "The workspace";
  const [row] = await tx`select name from workflows where workspace_id = ${ws} and id = ${workflowId}`;
  return row?.name ?? "An automation";
}

export async function isBudgetPaused(tx: Tx, ws: string, workflowId: string): Promise<boolean> {
  const [row] = await tx`select 1 from workspace_budgets where workspace_id = ${ws} and paused_at is not null
    union all select 1 from automation_budgets where workspace_id = ${ws} and workflow_id = ${workflowId} and paused_at is not null`;
  return !!row;
}
