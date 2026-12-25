import Link from "next/link";
import { BudgetMeter } from "@/components/platform/budget-meter";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import type { Budget } from "@/lib/budget/budget";

/** Shown once a workspace has a limit. */
export function BudgetCard({ budget }: { budget: Budget & { total: number } }) {
  return (
    <Card className="space-y-4">
      <div><CardTitle>Budget this month</CardTitle><CardDescription>{budget.paused ? "All automations are paused." : "Starts again on the 1st."}</CardDescription></div>
      <BudgetMeter label="Workspace" used={budget.spent} limit={budget.total} warnPercent={budget.warnPercent} />
      <p className="text-sm"><Link href="/usage" className="underline underline-offset-4">{budget.paused ? "See how to resume" : "See usage and budgets"}</Link></p>
    </Card>
  );
}
