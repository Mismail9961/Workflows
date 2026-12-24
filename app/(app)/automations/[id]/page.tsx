import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DetailTabs } from "@/components/automations/detail-tabs";
import { PageShell } from "@/components/layout/page-shell";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Button } from "@/components/ui/button";
import { can } from "@/lib/auth/member";
import { idSchema } from "@/lib/auth/schemas";
import { requirePageAccess } from "@/lib/auth/session";
import { getAutomation } from "@/lib/automations/store";
import { timeAgo } from "@/lib/format";
import { listRuns } from "@/lib/runs/store";
import { findNode } from "@/lib/workflow/registry";
import { nameOf, validateGraph } from "@/lib/workflow/validate";

export const metadata: Metadata = { title: "Automation" };

export default async function AutomationPage({ params }: { params: Promise<{ id: string }> }) {
  const member = await requirePageAccess("workflow.view");
  const { id } = await params;
  const automation = idSchema.safeParse(id).success ? await getAutomation(member, id) : null;
  if (!automation) notFound();
  const { name, status, updatedAt, draft: { graph } } = automation;
  const runs = await listRuns(member, { workflowId: id, limit: 20 });
  const canEdit = can(member, "workflow.edit");
  const steps = [...graph.nodes].sort((a, b) => a.position.x - b.position.x || a.position.y - b.position.y)
    .map((n) => ({ id: n.id, type: n.type, name: nameOf(n), kind: findNode(n.type, n.typeVersion)?.name ?? "Unknown step" }));
  return (
    <PageShell title={name} action={canEdit && <Button asChild><Link href={`/editor/${id}`}>Open editor</Link></Button>}>
      <Breadcrumbs items={[{ label: "Automations", href: "/automations" }, { label: name }]} />
      <DetailTabs
        automation={{ id, name, status, updated: timeAgo(updatedAt) }} steps={steps} runs={runs}
        problems={validateGraph(graph).filter((i) => i.level === "error").length} canEdit={canEdit} canDelete={can(member, "workflow.delete")}
      />
    </PageShell>
  );
}
