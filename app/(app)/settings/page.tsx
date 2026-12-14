import type { Metadata } from "next";
import { PageShell } from "@/components/layout/page-shell";
import { SettingsTabs } from "@/components/settings/settings-tabs";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <PageShell title="Settings" description="Your account and this workspace.">
      <SettingsTabs />
    </PageShell>
  );
}
