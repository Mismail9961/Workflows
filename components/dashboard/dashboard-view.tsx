import { Blocks } from "lucide-react";
import Link from "next/link";
import { AutomationRows, type AutomationRow } from "@/components/automations/automation-list";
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

/** Preview a state with /dashboard?state=data|empty|loading|error. Until runs exist (step 6) the default shows recent automations. */
export function DashboardView({ state, automations }: { state: DashboardState; automations: AutomationRow[] }) {
  if (state === "loading") return <DashboardSkeleton />;
  if (state === "error") return <DashboardError />;
  if (state === "empty" && automations.length > 0) {
    return (
      <div className="space-y-6">
        <NextAutomation />
        <section className="space-y-3">
          <div className="flex items-center justify-between"><h2 className="text-lg font-medium">Recent automations</h2><Link href="/automations" className="text-sm underline underline-offset-4">View all</Link></div>
          <AutomationRows items={automations} />
        </section>
      </div>
    );
  }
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
