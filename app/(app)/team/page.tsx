import { Users } from "lucide-react";
import type { Metadata } from "next";
import { EmptyState } from "@/components/layout/empty-state";
import { PageShell } from "@/components/layout/page-shell";

export const metadata: Metadata = { title: "Team" };

export default function TeamPage() {
  return (
    <PageShell title="Team" description="People in this workspace.">
      <EmptyState
        icon={Users}
        title="Team is not set up yet"
        description="Inviting people arrives with sign-in."
        action={{ href: "/dashboard", label: "Back to dashboard" }}
      />
    </PageShell>
  );
}
