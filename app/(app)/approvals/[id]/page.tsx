import type { Metadata } from "next";
import { ApprovalDetail } from "@/components/approvals/approval-detail";
import { PageShell } from "@/components/layout/page-shell";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";

export const metadata: Metadata = { title: "Approval" };

// TODO(step 6): load the real request; Operators and above can decide.
export default function ApprovalPage() {
  return (
    <PageShell title="Add 3 new leads to “Sales leads”?" description="From New lead to sheet · 3 hours ago">
      <Breadcrumbs items={[{ label: "Approvals", href: "/approvals" }, { label: "Request" }]} />
      <ApprovalDetail />
    </PageShell>
  );
}
