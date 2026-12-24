import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/layout/page-shell";
import { TEMPLATES } from "@/components/templates/sample-data";
import { TemplateDetail } from "@/components/templates/template-detail";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { requirePageAccess } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Template" };

export default async function TemplatePage({ params }: { params: Promise<{ id: string }> }) {
  await requirePageAccess("workflow.view");
  const { id } = await params;
  const template = TEMPLATES.find((t) => t.id === id);
  if (!template) notFound();
  return (
    <PageShell title={template.title} description={template.description}>
      <Breadcrumbs items={[{ label: "Templates", href: "/templates" }, { label: template.title }]} />
      <TemplateDetail id={template.id} />
    </PageShell>
  );
}
