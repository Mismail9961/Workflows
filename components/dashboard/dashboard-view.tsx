import Link from "next/link";
import type { ReactNode } from "react";
import { AutomationRows, type AutomationRow } from "@/components/automations/automation-list";
import { RunRows } from "@/components/runs/run-list";
import type { RunCounts, RunRow } from "@/lib/runs/store";
import { NextAutomation } from "./next-automation";
import { StatCards } from "./stat-cards";

type DashboardViewProps = { automations: AutomationRow[]; runs: RunRow[]; counts: RunCounts; canCreate: boolean };

// TODO(step 10): add <AlertsPanel> and <BudgetCard> with real alerts and budgets.
export function DashboardView({ automations, runs, counts, canCreate }: DashboardViewProps) {
  return (
    <div className="space-y-8">
      {canCreate && <NextAutomation />}
      <StatCards counts={counts} />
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
