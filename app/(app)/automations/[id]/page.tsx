import type { Metadata } from "next";
import Link from "next/link";
import { DetailTabs } from "@/components/automations/detail-tabs";
import { PageShell } from "@/components/layout/page-shell";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Button } from "@/components/ui/button";
import { requirePageAccess } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Automation" };

// TODO(step 9): load the real automation. Unknown ids should show the not-found page.
export default async function AutomationPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePageAccess("workflow.view");
  const { id } = await params;
  return (
    <PageShell title="Weekly order summary" action={<Button asChild><Link href={`/editor/${id}`}>Open editor</Link></Button>}>
      <Breadcrumbs items={[{ label: "Automations", href: "/automations" }, { label: "Weekly order summary" }]} />
      <DetailTabs />
    </PageShell>
  );
}
