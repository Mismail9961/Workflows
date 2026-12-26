import { Blocks } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { AutomationList } from "@/components/automations/automation-list";
import { NewAutomationButton } from "@/components/automations/new-button";
import { PageShell } from "@/components/layout/page-shell";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { can } from "@/lib/auth/member";
import { requirePageAccess } from "@/lib/auth/session";
import { listAutomations } from "@/lib/automations/store";
import { timeAgo } from "@/lib/format";

export const metadata: Metadata = { title: "Automations" };

export default async function AutomationsPage() {
  const member = await requirePageAccess("workflow.view");
  const items = await listAutomations(member);
  const canCreate = can(member, "workflow.create");
  const actions = canCreate && <div className="flex flex-wrap gap-2"><Button asChild variant="ghost"><Link href="/templates">Browse templates</Link></Button><NewAutomationButton>Empty canvas</NewAutomationButton><Button asChild><Link href="/create">Create automation</Link></Button></div>;
  return (
    <PageShell title="Automations" description="Everything you have built." action={items.length > 0 && actions}>
      {items.length > 0 && <AutomationList items={items.map(({ updatedAt, ...a }) => ({ ...a, updated: timeAgo(updatedAt) }))} />}
      {items.length === 0 && (
        <EmptyState icon={Blocks} title="No automations yet" description={canCreate ? "Describe what you want, or build it step by step yourself." : "Automations your team builds appear here."}>
          <div className="mt-6">{actions}</div>
        </EmptyState>
      )}
    </PageShell>
  );
}
