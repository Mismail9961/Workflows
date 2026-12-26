import type { Member } from "@/lib/auth/member";
import { dbAs } from "@/lib/db/sql";
import { money } from "@/lib/format";
import type { Tx } from "@/lib/orchestrator/types";
import { setTriggers } from "@/lib/publishing/triggers";
import { audit } from "@/lib/team/audit";
import { checkBudgets, isBudgetPaused, readBudget, type Budget } from "./budget";

type Problem = { error: string } | null;
export type UsageView = {
  workspace: Budget;
  automations: { id: string; name: string; spent: number; limit: number | null; paused: boolean }[];
  /** The last 14 days, oldest first. */
  days: { day: string; micros: number }[];
};

export async function getUsage(member: Member): Promise<UsageView> {
  const ws = member.workspaceId;
  return dbAs(member, async (tx) => {
    const workspace = await readBudget(tx, { ws });
    const automations = await tx`select w.id, w.name, b.monthly_limit_micros as limit, b.paused_at is not null as paused, coalesce(u.spent, 0) as spent from workflows w
      left join automation_budgets b on b.workspace_id = w.workspace_id and b.workflow_id = w.id
      left join (select workflow_id, sum(cost_micros) as spent from usage_events where workspace_id = ${ws}
        and created_at >= date_trunc('month', now() at time zone 'utc') at time zone 'utc' group by 1) u on u.workflow_id = w.id
      where w.workspace_id = ${ws} and w.status <> 'archived' order by spent desc, w.name limit 200`;
    const days = await tx`select to_char(d, 'YYYY-MM-DD') as day, coalesce(sum(u.cost_micros), 0) as micros
      from generate_series(date_trunc('day', now() at time zone 'utc') - interval '13 days', date_trunc('day', now() at time zone 'utc'), interval '1 day') d
      left join usage_events u on u.workspace_id = ${ws} and u.created_at >= d at time zone 'utc' and u.created_at < (d + interval '1 day') at time zone 'utc' group by d order by d`;
    return {
      workspace, days: days.map((d) => ({ day: d.day, micros: Number(d.micros) })),
      automations: automations.map((a) => ({ id: a.id, name: a.name, spent: Number(a.spent), limit: a.limit === null ? null : Number(a.limit), paused: a.paused })),
    };
  });
}

/** A paused budget stays paused after this, until someone resumes it. A limit below what was spent stops new runs at once. */
export async function setLimit(member: Member, micros: number, workflowId?: string): Promise<Problem> {
  const ws = member.workspaceId;
  return dbAs(member, async (tx) => {
    await readBudget(tx, { ws }, true); // always lock the workspace first, like a starting run does
    if (workflowId) {
      const [workflow] = await tx`select name from workflows where workspace_id = ${ws} and id = ${workflowId} and status <> 'archived'`;
      if (!workflow) return { error: "This automation was deleted." };
      await tx`insert into automation_budgets (workspace_id, workflow_id, monthly_limit_micros) values (${ws}, ${workflowId}, ${micros})
        on conflict (workspace_id, workflow_id) do update set monthly_limit_micros = excluded.monthly_limit_micros, warned_at = null`;
      await audit(tx, member, "budget.changed", "workflow", workflowId, `Set the monthly limit of ${workflow.name} to ${money(micros)}`);
    } else {
      await tx`insert into workspace_budgets (workspace_id, monthly_limit_micros) values (${ws}, ${micros})
        on conflict (workspace_id) do update set monthly_limit_micros = excluded.monthly_limit_micros, warned_at = null`;
      await audit(tx, member, "budget.changed", "workspace", ws, `Set the monthly limit of the workspace to ${money(micros)}`);
    }
    await checkBudgets(tx, ws, workflowId);
    return null;
  });
}

/** Pretend credit: no payment is taken. It counts for this month only. */
export async function addCredit(member: Member, micros: number): Promise<Problem> {
  const ws = member.workspaceId;
  return dbAs(member, async (tx) => {
    const [budget] = await tx`update workspace_budgets set warned_at = null where workspace_id = ${ws} returning 1`;
    if (!budget) return { error: "Set a monthly limit first. Without one, nothing is stopped." };
    await tx`insert into credit_ledger (workspace_id, amount_micros, reason, created_by) values (${ws}, ${micros}, 'top_up', ${member.userId})`;
    await audit(tx, member, "budget.credit_added", "workspace", ws, `Added ${money(micros)} of preview credit`);
    return null;
  });
}

/** Lets runs start again. Automations that someone paused by hand stay paused. */
export async function resumeBudget(member: Member, workflowId?: string): Promise<Problem> {
  const ws = member.workspaceId;
  return dbAs(member, async (tx) => {
    const { paused, total, spent } = await readBudget(tx, { ws, workflowId }, true);
    if (!paused) return { error: "This is not paused any more. Reload the page." };
    if (total !== null && spent >= total) return { error: workflowId ? "The budget is still used up. Raise the limit first." : "The budget is still used up. Raise the limit or add credit first." };
    await (workflowId
      ? tx`update automation_budgets set paused_at = null where workspace_id = ${ws} and workflow_id = ${workflowId}`
      : tx`update workspace_budgets set paused_at = null where workspace_id = ${ws}`);
    await revive(tx, ws, workflowId);
    await audit(tx, member, "budget.resumed", workflowId ? "workflow" : "workspace", workflowId ?? ws, `Resumed ${workflowId ? "an automation" : "all automations"} after a budget stop`);
    return null;
  });
}

async function revive(tx: Tx, ws: string, workflowId?: string) {
  const stopped = await tx`select w.id, v.id as version_id, v.graph from workflows w join workflow_versions v on v.workspace_id = w.workspace_id and v.id = w.active_version_id
    where w.workspace_id = ${ws} ${workflowId ? tx`and w.id = ${workflowId}` : tx``} and w.status = 'budget_paused' for update of w`;
  for (const w of stopped) {
    if (await isBudgetPaused(tx, ws, w.id)) continue; // the other budget still stops it
    await tx`update workflows set status = 'active' where workspace_id = ${ws} and id = ${w.id}`;
    await setTriggers(tx, { ws, workflowId: w.id }, w.version_id, w.graph, true);
  }
}
