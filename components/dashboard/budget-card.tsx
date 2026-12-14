import { BudgetMeter } from "@/components/platform/budget-meter";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";

export function BudgetCard() {
  return (
    <Card className="space-y-4">
      <div><CardTitle>Budget left this month</CardTitle><CardDescription>Resets on the 1st.</CardDescription></div>
      <BudgetMeter label="Workspace" used={42} limit={100} />
    </Card>
  );
}
