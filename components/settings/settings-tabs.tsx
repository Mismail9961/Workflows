"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ApiKeysTab } from "./api-keys-tab";
import { AuditLogTab } from "./audit-log-tab";
import { ProfileTab } from "./profile-tab";
import { RetentionTab } from "./retention-tab";
import { SecurityTab } from "./security-tab";
import { WorkspaceTab } from "./workspace-tab";

const TABS = [["profile", "Profile", ProfileTab], ["security", "Security", SecurityTab], ["workspace", "Workspace", WorkspaceTab], ["retention", "Retention", RetentionTab], ["keys", "API keys", ApiKeysTab], ["audit", "Audit log", AuditLogTab]] as const;

export function SettingsTabs() {
  return (
    <Tabs defaultValue="profile" className="space-y-6">
      <TabsList>{TABS.map(([v, label]) => <TabsTrigger key={v} value={v}>{label}</TabsTrigger>)}</TabsList>
      {TABS.map(([v, , Panel]) => <TabsContent key={v} value={v}><Panel /></TabsContent>)}
    </Tabs>
  );
}
