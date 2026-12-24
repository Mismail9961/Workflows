import type { Metadata } from "next";
import { PageShell } from "@/components/layout/page-shell";
import { TemplateGallery } from "@/components/templates/template-gallery";
import { requirePageAccess } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Templates" };

export default async function TemplatesPage() {
  await requirePageAccess("workflow.view");
  return (
    <PageShell title="Templates" description="Ready-made starting points. Copy one and change anything.">
      <TemplateGallery />
    </PageShell>
  );
}
