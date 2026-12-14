import { PageShell } from "@/components/layout/page-shell";
import { DashboardSkeleton } from "@/components/dashboard/dashboard-skeleton";

export default function Loading() {
  return (
    <PageShell title="Dashboard">
      <DashboardSkeleton />
    </PageShell>
  );
}
