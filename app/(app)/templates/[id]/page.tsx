import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/layout/page-shell";
import { TemplateDetail } from "@/components/templates/template-detail";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { can } from "@/lib/auth/member";
import { requirePageAccess } from "@/lib/auth/session";
import { getTemplate } from "@/lib/templates/store";

export const metadata: Metadata = { title: "Template" };

export default async function TemplatePage({ params }: { params: Promise<{ id: string }> }) {
  const member = await requirePageAccess("workflow.view");
  const template = await getTemplate(member, (await params).id);
  if (!template) notFound();
  return (
    <PageShell title={template.name} description={template.description}>
      <Breadcrumbs items={[{ label: "Templates", href: "/templates" }, { label: template.name }]} />
      <TemplateDetail template={template} canCopy={can(member, "workflow.create")} />
    </PageShell>
  );
}
