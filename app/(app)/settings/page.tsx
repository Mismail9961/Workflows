import { Settings } from "lucide-react";
import type { Metadata } from "next";
import { EmptyState } from "@/components/layout/empty-state";
import { PageShell } from "@/components/layout/page-shell";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <PageShell title="Settings" description="Workspace preferences.">
      <EmptyState
        icon={Settings}
        title="Nothing to configure yet"
        description="Settings for your workspace will appear here."
        action={{ href: "/dashboard", label: "Back to dashboard" }}
      />
    </PageShell>
  );
}
