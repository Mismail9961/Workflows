import type { Metadata } from "next";
import { PageShell } from "@/components/layout/page-shell";
import { RunDetail } from "@/components/runs/run-detail";
import type { RunKind } from "@/components/runs/sample-data";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { requirePageAccess } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Run" };
const KINDS: RunKind[] = ["failed", "running", "waiting", "success"];

// TODO(step 6): load the real run. Preview other states with ?status=running|waiting|success.
export default async function RunPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requirePageAccess("run.view");
  const { status } = await searchParams;
  return (
    <PageShell title="Invoice sync">
      <Breadcrumbs items={[{ label: "Runs", href: "/runs" }, { label: "Invoice sync" }]} />
      <RunDetail kind={KINDS.find((k) => k === status) ?? "failed"} />
    </PageShell>
  );
}
