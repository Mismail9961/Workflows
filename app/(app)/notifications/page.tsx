import type { Metadata } from "next";
import { PageShell } from "@/components/layout/page-shell";
import { NotificationsTabs } from "@/components/notifications/notifications-tabs";

export const metadata: Metadata = { title: "Notifications" };

export default function NotificationsPage() {
  return (
    <PageShell title="Notifications" description="Alerts about runs, approvals and budgets.">
      <NotificationsTabs />
    </PageShell>
  );
}
