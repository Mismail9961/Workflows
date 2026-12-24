import type { Metadata } from "next";
import Link from "next/link";
import { DashboardView, type DashboardState } from "@/components/dashboard/dashboard-view";
import { PageShell } from "@/components/layout/page-shell";
import { Button } from "@/components/ui/button";
import { can } from "@/lib/auth/member";
import { requirePageAccess } from "@/lib/auth/session";
import { listAutomations } from "@/lib/automations/store";
import { timeAgo } from "@/lib/format";

export const metadata: Metadata = { title: "Dashboard" };

const STATES: DashboardState[] = ["data", "empty", "loading", "error"];

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ state?: string }> }) {
  const member = await requirePageAccess("workflow.view");
  const { state } = await searchParams;
  const view = STATES.find((s) => s === state) ?? "empty";
  const automations = (await listAutomations(member)).slice(0, 5).map(({ updatedAt, ...a }) => ({ ...a, updated: timeAgo(updatedAt) }));
  return (
    <PageShell
      title="Dashboard"
      description="An overview of your automations."
      action={view !== "empty" && can(member, "workflow.create") && <Button asChild><Link href="/create">Create automation</Link></Button>}
    >
      <DashboardView state={view} automations={automations} />
    </PageShell>
  );
}
