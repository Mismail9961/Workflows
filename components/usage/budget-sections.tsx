import { BudgetMeter } from "@/components/platform/budget-meter";
import { ConfirmButton } from "@/components/runs/confirm-button";
import { resumeAfterBudget } from "@/app/actions/budgets";
import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import type { UsageView } from "@/lib/budget/manage";
import { money } from "@/lib/format";
import { CreditDialog, LimitDialog } from "./budget-modals";

export function WorkspaceBudget({ budget, canEdit }: { budget: UsageView["workspace"]; canEdit: boolean }) {
  const { limit, total, spent, warnPercent } = budget;
  return (
    <Card className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div><CardTitle>Workspace budget</CardTitle><CardDescription>{limit === null ? "No limit set, so nothing stops automations from spending more." : `Starts again on the 1st. We tell you at ${warnPercent}% and stop new runs at the limit.`}</CardDescription></div>
        {canEdit && <div className="flex gap-2"><LimitDialog limit={limit} />{limit !== null && <CreditDialog primary />}</div>}
      </div>
      {total === null ? <p className="text-sm">{money(spent)} spent this month</p> : <BudgetMeter label="This month" used={spent} limit={total} warnPercent={warnPercent} />}
      {total !== null && limit !== null && total > limit && <p className="text-sm text-muted-foreground">Includes {money(total - limit)} of credit added this month.</p>}
    </Card>
  );
}

export function AutomationBudgets({ automations, canEdit }: { automations: UsageView["automations"]; canEdit: boolean }) {
  return (
    <Card className="space-y-2 p-0">
      <CardTitle className="p-4 pb-0">Per automation</CardTitle>
      <ul className="divide-y">
        {automations.map(({ id, name, spent, limit, paused }) => (
          <li key={id} className="flex flex-wrap items-center gap-x-4 gap-y-3 p-4">
            <div className="min-w-0 flex-1 basis-56">
              {limit !== null ? <BudgetMeter label={name} used={spent} limit={limit} />
                : <p className="flex justify-between gap-3 text-sm"><span className="min-w-0 truncate font-medium">{name}</span><span className="shrink-0 text-muted-foreground">{money(spent)}, no limit</span></p>}
            </div>
            {paused && <Badge status="danger">Paused</Badge>}
            {canEdit && paused && <ConfirmButton trigger="Resume" title={`Resume ${name}?`} confirm="Resume" cancel="Stay paused" description="It starts running again and may send real messages." onConfirm={resumeAfterBudget.bind(null, id)} />}
            {canEdit && <LimitDialog limit={limit} automation={{ id, name }} />}
          </li>
        ))}
      </ul>
    </Card>
  );
}
