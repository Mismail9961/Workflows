import { BudgetMeter } from "@/components/platform/budget-meter";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { AmountDialog } from "./budget-modals";
import { AUTOMATION_BUDGETS, WORKSPACE_BUDGET } from "./sample-data";

export function WorkspaceBudget() {
  return (
    <Card className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div><CardTitle>Workspace budget</CardTitle><CardDescription>Resets on the 1st. We pause everything at the limit.</CardDescription></div>
        <div className="flex gap-2">
          <AmountDialog trigger="Edit limit" title="Change the monthly limit" description="Applies from now until you change it." field="Monthly limit ($)" action="Save limit" done="Limit saved" initial={String(WORKSPACE_BUDGET.limit)} />
          <AmountDialog primary trigger="Add credit" title="Add credit" description="This is a preview. No real payment is taken." field="Amount ($)" action="Add credit" done="Credit added (preview)" />
        </div>
      </div>
      <BudgetMeter label="This month" used={WORKSPACE_BUDGET.used} limit={WORKSPACE_BUDGET.limit} />
    </Card>
  );
}

export function AutomationBudgets() {
  return (
    <Card className="space-y-2 p-0">
      <CardTitle className="p-4 pb-0">Per automation</CardTitle>
      <ul className="divide-y">
        {AUTOMATION_BUDGETS.map((a) => (
          <li key={a.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 p-4">
            <div className="min-w-0 flex-1 basis-56">
              {a.limit ? <BudgetMeter label={a.name} used={a.used} limit={a.limit} /> : <p className="text-sm"><span className="font-medium">{a.name}</span> <span className="text-muted-foreground">· no limit set</span></p>}
            </div>
            <AmountDialog trigger="Edit limit" title={`Limit for ${a.name}`} description="Monthly spend allowed for this automation." field="Monthly limit ($)" action="Save limit" done="Limit saved" initial={a.limit ? String(a.limit) : ""} />
          </li>
        ))}
      </ul>
    </Card>
  );
}
