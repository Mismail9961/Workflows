import { CircleCheckBig } from "lucide-react";
import type { Metadata } from "next";
import { ApprovalList } from "@/components/approvals/approval-list";
import { PageShell } from "@/components/layout/page-shell";
import { EmptyState } from "@/components/ui/empty-state";
import { requirePageAccess } from "@/lib/auth/session";
import { listApprovals } from "@/lib/runs/approvals";

export const metadata: Metadata = { title: "Approvals" };

export default async function ApprovalsPage() {
  const items = await listApprovals(await requirePageAccess("run.view"));
  return (
    <PageShell title="Approvals" description="Requests waiting for a person to decide.">
      {items.length > 0 ? <ApprovalList items={items} />
        : <EmptyState icon={CircleCheckBig} title="Nothing to approve" description="When an automation needs a person to say yes, it will show up here." action={{ href: "/automations", label: "View automations" }} />}
    </PageShell>
  );
}
