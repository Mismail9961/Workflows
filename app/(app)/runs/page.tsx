import { Activity } from "lucide-react";
import type { Metadata } from "next";
import { EmptyState } from "@/components/layout/empty-state";
import { PageShell } from "@/components/layout/page-shell";

export const metadata: Metadata = { title: "Runs" };

export default function RunsPage() {
  return (
    <PageShell title="Runs" description="The history of every run.">
      <EmptyState
        icon={Activity}
        title="No runs yet"
        description="Publish an automation to see its runs here."
        action={{ href: "/automations", label: "View automations" }}
      />
    </PageShell>
  );
}
