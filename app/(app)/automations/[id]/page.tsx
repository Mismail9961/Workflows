import { Blocks } from "lucide-react";
import type { Metadata } from "next";
import { EmptyState } from "@/components/layout/empty-state";
import { PageShell } from "@/components/layout/page-shell";

export const metadata: Metadata = { title: "Automation" };

// TODO(step 5): replace with the full-screen editor.
export default function AutomationPage() {
  return (
    <PageShell title="Automation">
      <EmptyState
        icon={Blocks}
        title="The editor is not ready yet"
        description="You will edit and test this automation here."
        action={{ href: "/automations", label: "Back to automations" }}
      />
    </PageShell>
  );
}
