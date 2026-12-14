import { Wallet } from "lucide-react";
import { ErrorRetry } from "@/components/automations/error-retry";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { AutomationBudgets, WorkspaceBudget } from "./budget-sections";
import { PausedBanner } from "./paused-banner";
import { SpendChart } from "./spend-chart";

export type UsageState = "data" | "paused" | "empty" | "loading" | "error";

/** Preview with /usage?state=data|paused|empty|loading|error. Default is empty until step 10. */
export function UsageView({ state }: { state: UsageState }) {
  if (state === "loading") return <div role="status" aria-label="Loading" className="space-y-4"><Skeleton className="h-40" /><Skeleton className="h-56" /></div>;
  if (state === "error") return <ErrorRetry href="/usage" />;
  if (state === "empty") return <EmptyState icon={Wallet} title="No usage yet" description="Spend appears here once an automation runs. You can set a monthly limit any time." action={{ href: "/automations", label: "View automations" }} />;
  return (
    <div className="space-y-6">
      {state === "paused" && <PausedBanner />}
      <WorkspaceBudget />
      <SpendChart />
      <AutomationBudgets />
    </div>
  );
}
