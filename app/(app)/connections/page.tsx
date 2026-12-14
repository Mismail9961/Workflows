import { PlugZap } from "lucide-react";
import type { Metadata } from "next";
import { EmptyState } from "@/components/layout/empty-state";
import { PageShell } from "@/components/layout/page-shell";

export const metadata: Metadata = { title: "Connections" };

export default function ConnectionsPage() {
  return (
    <PageShell title="Connections" description="The apps your automations can use.">
      <EmptyState
        icon={PlugZap}
        title="No connections yet"
        description="Connecting apps is not available yet. You can plan your automation first."
        action={{ href: "/create", label: "Create automation" }}
      />
    </PageShell>
  );
}
