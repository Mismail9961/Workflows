import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/layout/page-shell";
import { RunDetail } from "@/components/runs/run-detail";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { can } from "@/lib/auth/member";
import { idSchema } from "@/lib/auth/schemas";
import { requirePageAccess } from "@/lib/auth/session";
import { getFix } from "@/lib/fixes/store";
import { getRun } from "@/lib/runs/store";

export const metadata: Metadata = { title: "Run" };

export default async function RunPage({ params }: { params: Promise<{ id: string }> }) {
  const member = await requirePageAccess("run.view");
  const { id } = await params;
  const run = idSchema.safeParse(id).success ? await getRun(member, id) : null;
  if (!run) notFound();
  const fix = run.status === "failed" && can(member, "workflow.edit") ? await getFix(member, id) : null;
  return (
    <PageShell title={run.name}>
      <Breadcrumbs items={[{ label: "Runs", href: "/runs" }, { label: run.name }]} />
      <RunDetail run={run} fix={fix} canCancel={can(member, "run.cancel")} canRetry={can(member, "run.execute")} />
    </PageShell>
  );
}
