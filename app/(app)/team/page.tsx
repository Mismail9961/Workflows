import type { Metadata } from "next";
import { PageShell } from "@/components/layout/page-shell";
import { TeamTabs } from "@/components/team/team-tabs";

export const metadata: Metadata = { title: "Team" };

export default function TeamPage() {
  return (
    <PageShell title="Team" description="Who can do what in this workspace.">
      <TeamTabs />
    </PageShell>
  );
}
