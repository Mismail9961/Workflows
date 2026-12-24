import { Activity } from "lucide-react";
import type { Metadata } from "next";
import { PageShell } from "@/components/layout/page-shell";
import { AutoRefresh } from "@/components/runs/auto-refresh";
import { RunList } from "@/components/runs/run-list";
import { EmptyState } from "@/components/ui/empty-state";
import { requirePageAccess } from "@/lib/auth/session";
import { isActive } from "@/lib/runs/status";
import { listRuns } from "@/lib/runs/store";

export const metadata: Metadata = { title: "Runs" };

export default async function RunsPage() {
  const runs = await listRuns(await requirePageAccess("run.view"));
  return (
    <PageShell title="Runs" description="The history of every run.">
      <AutoRefresh active={runs.some((r) => isActive(r.status))} seconds={5} />
      {runs.length > 0 ? <RunList runs={runs} />
        : <EmptyState icon={Activity} title="No runs yet" description="Open an automation in the editor and press Test to see a run here." action={{ href: "/automations", label: "View automations" }} />}
    </PageShell>
  );
}
