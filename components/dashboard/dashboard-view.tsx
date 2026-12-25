import Link from "next/link";
import type { ReactNode } from "react";
import { AutomationRows, type AutomationRow } from "@/components/automations/automation-list";
import { RunRows } from "@/components/runs/run-list";
import type { RunCounts, RunRow } from "@/lib/runs/store";
import type { AlertRow } from "@/lib/alerts/store";
import type { Budget } from "@/lib/budget/budget";
import { AlertsPanel } from "./alerts-panel";
import { BudgetCard } from "./budget-card";
import { NextAutomation } from "./next-automation";
import { StatCards } from "./stat-cards";

type DashboardViewProps = { automations: AutomationRow[]; runs: RunRow[]; counts: RunCounts; alerts: AlertRow[]; budget: Budget; canCreate: boolean };

export function DashboardView({ automations, runs, counts, alerts, budget, canCreate }: DashboardViewProps) {
  return (
    <div className="space-y-8">
      {canCreate && <NextAutomation />}
      <StatCards counts={counts} />
      {(alerts.length > 0 || budget.total !== null) && (
        <div className="grid items-start gap-8 lg:grid-cols-2">
          {alerts.length > 0 && <AlertsPanel alerts={alerts} />}
          {budget.total !== null && <BudgetCard budget={{ ...budget, total: budget.total }} />}
        </div>
      )}
      <div className="grid gap-8 lg:grid-cols-2">
        <Section title="Recent runs" href="/runs">
          {runs.length ? <RunRows runs={runs} /> : <p className="text-sm text-muted-foreground">No runs yet. Open an automation and press Test.</p>}
        </Section>
        <Section title="Recent automations" href="/automations"><AutomationRows items={automations} /></Section>
      </div>
    </div>
  );
}

function Section({ title, href, children }: { title: string; href: string; children: ReactNode }) {
  return (
    <section className="min-w-0 space-y-3">
      <div className="flex items-center justify-between"><h2 className="text-lg font-medium">{title}</h2><Link href={href} aria-label={`View all: ${title}`} className="text-sm underline underline-offset-4">View all</Link></div>
      {children}
    </section>
  );
}
