import { Blocks } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { DashboardView } from "@/components/dashboard/dashboard-view";
import { PageShell } from "@/components/layout/page-shell";
import { AutoRefresh } from "@/components/runs/auto-refresh";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { can } from "@/lib/auth/member";
import { requirePageAccess } from "@/lib/auth/session";
import { listAutomations } from "@/lib/automations/store";
import { timeAgo } from "@/lib/format";
import { isActive } from "@/lib/runs/status";
import { countRuns, listRuns } from "@/lib/runs/store";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const member = await requirePageAccess("workflow.view");
  const [all, runs, counts] = await Promise.all([listAutomations(member), listRuns(member, { limit: 5 }), countRuns(member)]);
  const automations = all.slice(0, 5).map(({ updatedAt, ...a }) => ({ ...a, updated: timeAgo(updatedAt) }));
  const canCreate = can(member, "workflow.create");
  const empty = automations.length === 0 && runs.length === 0;
  return (
    <PageShell title="Dashboard" description="An overview of your automations." action={!empty && canCreate && <Button asChild><Link href="/create">Create automation</Link></Button>}>
      <AutoRefresh active={runs.some((r) => isActive(r.status))} seconds={5} />
      {!empty && <DashboardView automations={automations} runs={runs} counts={counts} canCreate={canCreate} />}
      {empty && (
        <EmptyState icon={Blocks} title="No automations yet" description={canCreate ? "Describe what you want to automate and we will build it with you." : "Automations your team builds appear here."}
          action={canCreate ? { href: "/create", label: "Create automation" } : undefined} />
      )}
    </PageShell>
  );
}
