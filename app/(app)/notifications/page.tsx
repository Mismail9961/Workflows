import type { Metadata } from "next";
import { PageShell } from "@/components/layout/page-shell";
import { NotificationsTabs } from "@/components/notifications/notifications-tabs";
import { requirePageAccess } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Notifications" };

export default async function NotificationsPage() {
  await requirePageAccess("workflow.view");
  return (
    <PageShell title="Notifications" description="Alerts about runs, approvals and budgets.">
      <NotificationsTabs />
    </PageShell>
  );
}
