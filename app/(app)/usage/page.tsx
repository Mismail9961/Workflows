import type { Metadata } from "next";
import { PageShell } from "@/components/layout/page-shell";
import { UsageView, type UsageState } from "@/components/usage/usage-view";
import { requirePageAccess } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Usage and budgets" };
const STATES: UsageState[] = ["data", "paused", "empty", "loading", "error"];

export default async function UsagePage({ searchParams }: { searchParams: Promise<{ state?: string }> }) {
  await requirePageAccess("workflow.view");
  const { state } = await searchParams;
  return (
    <PageShell title="Usage and budgets" description="What your automations cost, and the limits that protect you.">
      <UsageView state={STATES.find((s) => s === state) ?? "empty"} />
    </PageShell>
  );
}
