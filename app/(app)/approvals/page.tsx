import type { Metadata } from "next";
import { ApprovalList, type ApprovalState } from "@/components/approvals/approval-list";
import { PageShell } from "@/components/layout/page-shell";
import { requirePageAccess } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Approvals" };
const STATES: ApprovalState[] = ["data", "empty", "loading", "error"];

export default async function ApprovalsPage({ searchParams }: { searchParams: Promise<{ state?: string }> }) {
  await requirePageAccess("run.view");
  const { state } = await searchParams;
  return (
    <PageShell title="Approvals" description="Requests waiting for a person to decide.">
      <ApprovalList state={STATES.find((s) => s === state) ?? "empty"} />
    </PageShell>
  );
}
