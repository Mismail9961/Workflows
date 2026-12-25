import type { Metadata } from "next";
import { PageShell } from "@/components/layout/page-shell";
import { NotificationsTabs } from "@/components/notifications/notifications-tabs";
import { listAlerts, listPreferences } from "@/lib/alerts/store";
import { requirePageAccess } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Notifications" };

export default async function NotificationsPage() {
  const member = await requirePageAccess("workflow.view");
  const [alerts, preferences] = await Promise.all([listAlerts(member), listPreferences(member)]);
  return (
    <PageShell title="Notifications" description="Alerts about runs, approvals and budgets.">
      <NotificationsTabs alerts={alerts} preferences={preferences} />
    </PageShell>
  );
}
