import { LayoutTemplate } from "lucide-react";
import type { Metadata } from "next";
import { EmptyState } from "@/components/layout/empty-state";
import { PageShell } from "@/components/layout/page-shell";

export const metadata: Metadata = { title: "Templates" };

export default function TemplatesPage() {
  return (
    <PageShell title="Templates" description="Ready-made starting points.">
      <EmptyState
        icon={LayoutTemplate}
        title="No templates yet"
        description="Templates will appear here. You can also start from a description."
        action={{ href: "/create", label: "Create automation" }}
      />
    </PageShell>
  );
}
