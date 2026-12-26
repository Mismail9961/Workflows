import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/layout/page-shell";
import { Button } from "@/components/ui/button";
import { AutomationBudgets, WorkspaceBudget } from "@/components/usage/budget-sections";
import { PausedBanner } from "@/components/usage/paused-banner";
import { SpendChart } from "@/components/usage/spend-chart";
import { can } from "@/lib/auth/member";
import { requirePageAccess } from "@/lib/auth/session";
import { getUsage } from "@/lib/budget/manage";

export const metadata: Metadata = { title: "Usage and budgets" };

export default async function UsagePage() {
  const member = await requirePageAccess("workflow.view");
  const { workspace, automations, days } = await getUsage(member);
  const canEdit = can(member, "billing.manage");
  return (
    <PageShell title="Usage and budgets" description="What live runs cost, and the limits that protect you. Prices are examples for now; you are not charged.">
      <div className="space-y-6">
        {workspace.paused && <PausedBanner canEdit={canEdit} left={workspace.total === null ? null : workspace.total - workspace.spent} />}
        <WorkspaceBudget budget={workspace} canEdit={canEdit} />
        <SpendChart days={days} />
        {automations.length > 0 ? <AutomationBudgets automations={automations} canEdit={canEdit} />
          : <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground"><p>Each automation gets its own limit here once you have one.</p><Button asChild variant="outline" size="sm"><Link href="/automations">View automations</Link></Button></div>}
      </div>
    </PageShell>
  );
}
