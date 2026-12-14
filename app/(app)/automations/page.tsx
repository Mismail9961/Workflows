import { Blocks } from "lucide-react";
import type { Metadata } from "next";
import { EmptyState } from "@/components/layout/empty-state";
import { PageShell } from "@/components/layout/page-shell";

export const metadata: Metadata = { title: "Automations" };

export default function AutomationsPage() {
  return (
    <PageShell title="Automations" description="Everything you have built.">
      <EmptyState
        icon={Blocks}
        title="No automations yet"
        description="Your drafts and live automations will appear here."
        action={{ href: "/create", label: "Create automation" }}
      />
    </PageShell>
  );
}
