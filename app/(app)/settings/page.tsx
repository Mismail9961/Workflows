import type { Metadata } from "next";
import { PageShell } from "@/components/layout/page-shell";
import { SettingsTabs } from "@/components/settings/settings-tabs";
import { can } from "@/lib/auth/member";
import { requirePageAccess, requireUser } from "@/lib/auth/session";
import { listDevices } from "@/lib/auth/sessions";
import { timeAgo } from "@/lib/format";
import { listAudit } from "@/lib/team/audit";
import { getRetention } from "@/lib/team/retention";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const member = await requirePageAccess("workflow.view");
  const user = await requireUser();
  const [devices, retention, events] = await Promise.all([listDevices(user), getRetention(member), can(member, "team.manage") ? listAudit(member) : null]);
  return (
    <PageShell title="Settings" description="Your account and this workspace.">
      <SettingsTabs
        user={{ name: user.name, email: user.email }}
        devices={devices.map(({ signedInAt, ...d }) => ({ ...d, signedIn: timeAgo(signedInAt) }))}
        workspaceName={member.workspaceName}
        canManageWorkspace={can(member, "workspace.manage")}
        retention={retention}
        events={events?.map((e) => ({ ...e, when: timeAgo(e.when) })) ?? null}
      />
    </PageShell>
  );
}
