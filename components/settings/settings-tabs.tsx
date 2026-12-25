"use client";

import type { ReactNode } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Retention } from "@/lib/team/retention-days";
import { AuditLogTab, type AuditRow } from "./audit-log-tab";
import { ProfileTab } from "./profile-tab";
import { RetentionTab } from "./retention-tab";
import { SecurityTab, type DeviceRow } from "./security-tab";
import { WorkspaceTab } from "./workspace-tab";

type SettingsTabsProps = {
  user: { name: string; email: string };
  devices: DeviceRow[];
  workspaceName: string;
  canManageWorkspace: boolean;
  retention: Retention;
  /** Null when the role may not see it. */
  events: AuditRow[] | null;
};

export function SettingsTabs({ user, devices, workspaceName, canManageWorkspace, retention, events }: SettingsTabsProps) {
  const tabs: [string, string, ReactNode][] = [
    ["profile", "Profile", <ProfileTab key="profile" {...user} />],
    ["security", "Security", <SecurityTab key="security" devices={devices} />],
  ];
  if (canManageWorkspace) {
    tabs.push(
      ["workspace", "Workspace", <WorkspaceTab key={workspaceName} name={workspaceName} />],
      ["retention", "Retention", <RetentionTab key="retention" saved={retention} />],
    );
  }
  if (events) tabs.push(["audit", "Audit log", <AuditLogTab key="audit" events={events} />]);
  return (
    <Tabs defaultValue="profile" className="space-y-6">
      <TabsList>{tabs.map(([v, label]) => <TabsTrigger key={v} value={v}>{label}</TabsTrigger>)}</TabsList>
      {tabs.map(([v, , panel]) => <TabsContent key={v} value={v}>{panel}</TabsContent>)}
    </Tabs>
  );
}
