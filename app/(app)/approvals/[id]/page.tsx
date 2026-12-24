import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ApprovalDetail } from "@/components/approvals/approval-detail";
import { PageShell } from "@/components/layout/page-shell";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { can } from "@/lib/auth/member";
import { idSchema } from "@/lib/auth/schemas";
import { requirePageAccess } from "@/lib/auth/session";
import { getApproval } from "@/lib/runs/approvals";

export const metadata: Metadata = { title: "Approval" };

export default async function ApprovalPage({ params }: { params: Promise<{ id: string }> }) {
  const member = await requirePageAccess("run.view");
  const { id } = await params;
  const approval = idSchema.safeParse(id).success ? await getApproval(member, id) : null;
  if (!approval) notFound();
  return (
    <PageShell title="Approval request" description={`From ${approval.automation} · ${approval.when}`}>
      <Breadcrumbs items={[{ label: "Approvals", href: "/approvals" }, { label: "Request" }]} />
      <ApprovalDetail approval={approval} canDecide={can(member, "approval.review")} />
    </PageShell>
  );
}
