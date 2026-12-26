import { LayoutTemplate } from "lucide-react";
import type { Metadata } from "next";
import { PageShell } from "@/components/layout/page-shell";
import { TemplateGallery } from "@/components/templates/template-gallery";
import { EmptyState } from "@/components/ui/empty-state";
import { requirePageAccess } from "@/lib/auth/session";
import { listTemplates } from "@/lib/templates/store";

export const metadata: Metadata = { title: "Templates" };

export default async function TemplatesPage() {
  const templates = await listTemplates(await requirePageAccess("workflow.view"));
  return (
    <PageShell title="Templates" description="Ready-made starting points. Copy one and change anything.">
      {templates.length > 0 ? <TemplateGallery templates={templates} />
        : <EmptyState icon={LayoutTemplate} title="No templates yet" description="Describe what you need and we will build it with you." action={{ href: "/create", label: "Create automation" }} />}
    </PageShell>
  );
}
