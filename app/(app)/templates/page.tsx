import type { Metadata } from "next";
import { PageShell } from "@/components/layout/page-shell";
import { TemplateGallery } from "@/components/templates/template-gallery";

export const metadata: Metadata = { title: "Templates" };

export default function TemplatesPage() {
  return (
    <PageShell title="Templates" description="Ready-made starting points. Copy one and change anything.">
      <TemplateGallery />
    </PageShell>
  );
}
