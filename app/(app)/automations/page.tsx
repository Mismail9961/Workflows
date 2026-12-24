import type { Metadata } from "next";
import Link from "next/link";
import { ListView, type ListState } from "@/components/automations/list-view";
import { PageShell } from "@/components/layout/page-shell";
import { Button } from "@/components/ui/button";
import { can } from "@/lib/auth/member";
import { requirePageAccess } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Automations" };
const STATES: ListState[] = ["data", "empty", "loading", "error"];

export default async function AutomationsPage({ searchParams }: { searchParams: Promise<{ state?: string }> }) {
  const member = await requirePageAccess("workflow.view");
  const { state } = await searchParams;
  const view = STATES.find((s) => s === state) ?? "empty";
  return (
    <PageShell title="Automations" description="Everything you have built." action={view !== "empty" && can(member, "workflow.create") && <Button asChild><Link href="/create">Create automation</Link></Button>}>
      <ListView state={view} />
    </PageShell>
  );
}
