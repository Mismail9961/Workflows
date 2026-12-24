import { Blocks } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { AlertsPanel } from "./alerts-panel";
import { BudgetCard } from "./budget-card";
import { DashboardError } from "./dashboard-error";
import { DashboardSkeleton } from "./dashboard-skeleton";
import { NextAutomation } from "./next-automation";
import { RecentRuns } from "./recent-runs";
import { StatCards } from "./stat-cards";

export type DashboardState = "data" | "empty" | "loading" | "error";

/** Preview a state with /dashboard?state=data|empty|loading|error. Until runs exist (step 6) the default is empty. */
export function DashboardView({ state }: { state: DashboardState }) {
  if (state === "loading") return <DashboardSkeleton />;
  if (state === "error") return <DashboardError />;
  if (state === "empty") {
    return (
      <EmptyState icon={Blocks} title="No automations yet" description="Describe what you want to automate and we will build it with you." action={{ href: "/create", label: "Create automation" }} />
    );
  }
  return (
    <div className="space-y-6">
      <NextAutomation />
      <Badge>Sample data</Badge>
      <StatCards />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2"><RecentRuns /></div>
        <div className="space-y-6"><AlertsPanel /><BudgetCard /></div>
      </div>
    </div>
  );
}
