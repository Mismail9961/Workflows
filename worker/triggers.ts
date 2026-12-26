import type postgres from "postgres";
import { BudgetStop, pauseForBudget } from "@/lib/budget/budget";
import { withContext } from "@/lib/db/client";
import { orchestrator } from "@/lib/orchestrator/postgres";
import { StepError } from "@/lib/workflow/node";
import { nextTime } from "@/lib/workflow/schedule";

/** Starts runs for webhooks that came in and schedules that are due. Several workers can do this at once. */
export async function startDue(sql: postgres.Sql): Promise<void> {
  for (const event of await sql`select id, workspace_id from pending_events()`) await quietly(sql, () => startEvent(sql, event.workspace_id, event.id));
  const due = await sql`select id, workspace_id from schedules where active and next_run_at <= now() order by next_run_at limit 200`;
  for (const schedule of due) await quietly(sql, () => startSchedule(sql, schedule.workspace_id, schedule.id));
}

/** One automation's problem must not stop the others. A full queue is not a problem: it is tried again in a second. */
async function quietly(sql: postgres.Sql, run: () => Promise<unknown>) {
  try {
    await run();
  } catch (error) {
    if (error instanceof BudgetStop) return withContext(sql, { workspaceId: error.scope.ws }, (tx) => pauseForBudget(tx, error.scope)).catch(report);
    if (!(error instanceof StepError)) report(error);
  }
}
const report = (error: unknown) => console.error("Could not start a run:", error instanceof Error ? error.message : error);

const startEvent = (sql: postgres.Sql, ws: string, id: string) => withContext(sql, { workspaceId: ws }, async (tx) => {
  const [event] = await tx`select e.workflow_id, e.payload, w.status, w.active_version_id from incoming_events e
    join workflows w on w.workspace_id = e.workspace_id and w.id = e.workflow_id
    where e.workspace_id = ${ws} and e.id = ${id} and e.pending for update of e skip locked`;
  if (!event) return;
  await tx`update incoming_events set pending = false where workspace_id = ${ws} and id = ${id}`;
  if (event.status !== "active") return; // paused since it arrived
  await orchestrator.start(tx, {
    workspaceId: ws, workflowId: event.workflow_id, createdBy: null, mode: "live", source: "webhook", payload: event.payload, eventId: id, target: { versionId: event.active_version_id },
  });
});

/** Times missed while no worker was running lead to one run, not many. */
const startSchedule = (sql: postgres.Sql, ws: string, id: string) => withContext(sql, { workspaceId: ws }, async (tx) => {
  const [s] = await tx`select s.workflow_id, s.version_id, s.cron, s.timezone, s.next_run_at from schedules s
    join workflows w on w.workspace_id = s.workspace_id and w.id = s.workflow_id and w.status = 'active'
    where s.workspace_id = ${ws} and s.id = ${id} and s.active and s.next_run_at <= now() for update of s skip locked`;
  if (!s) return;
  const next = nextTime(s.cron, s.timezone);
  await tx`update schedules set next_run_at = ${next ?? s.next_run_at}, active = ${next !== null} where workspace_id = ${ws} and id = ${id}`;
  await orchestrator.start(tx, {
    workspaceId: ws, workflowId: s.workflow_id, createdBy: null, mode: "live", source: "schedule",
    payload: { scheduledFor: (s.next_run_at as Date).toISOString() }, target: { versionId: s.version_id },
  });
});
