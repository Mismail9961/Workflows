import { Blocks } from "lucide-react";
import type { Metadata } from "next";
import { EmptyState } from "@/components/layout/empty-state";
import { PageShell } from "@/components/layout/page-shell";

export const metadata: Metadata = { title: "Dashboard" };

export default function DashboardPage() {
  return (
    <PageShell title="Dashboard" description="An overview of your automations.">
      <EmptyState
        icon={Blocks}
        title="No automations yet"
        description="Describe what you want to automate and we will build it with you."
        action={{ href: "/create", label: "Create automation" }}
      />
    </PageShell>
  );
}
