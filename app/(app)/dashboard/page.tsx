import type { Metadata } from "next";
import Link from "next/link";
import { DashboardView, type DashboardState } from "@/components/dashboard/dashboard-view";
import { PageShell } from "@/components/layout/page-shell";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Dashboard" };

const STATES: DashboardState[] = ["data", "empty", "loading", "error"];

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ state?: string }> }) {
  const { state } = await searchParams;
  const view = STATES.find((s) => s === state) ?? "empty";
  return (
    <PageShell
      title="Dashboard"
      description="An overview of your automations."
      action={view !== "empty" && <Button asChild><Link href="/create">Create automation</Link></Button>}
    >
      <DashboardView state={view} />
    </PageShell>
  );
}
