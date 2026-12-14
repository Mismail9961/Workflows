import { Wallet } from "lucide-react";
import type { Metadata } from "next";
import { EmptyState } from "@/components/layout/empty-state";
import { PageShell } from "@/components/layout/page-shell";

export const metadata: Metadata = { title: "Usage" };

export default function UsagePage() {
  return (
    <PageShell title="Usage" description="What you have used and what is left.">
      <EmptyState
        icon={Wallet}
        title="No usage yet"
        description="Usage and budgets will appear after your first run."
        action={{ href: "/automations", label: "View automations" }}
      />
    </PageShell>
  );
}
