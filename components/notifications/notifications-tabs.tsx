"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { AlertRow, Preference } from "@/lib/alerts/store";
import { Inbox } from "./inbox";
import { NotificationSettings } from "./notification-settings";

export function NotificationsTabs({ alerts, preferences }: { alerts: AlertRow[]; preferences: Preference[] }) {
  return (
    <Tabs defaultValue="inbox" className="space-y-6">
      <TabsList><TabsTrigger value="inbox">Inbox</TabsTrigger><TabsTrigger value="settings">Settings</TabsTrigger></TabsList>
      <TabsContent value="inbox"><Inbox alerts={alerts} /></TabsContent>
      <TabsContent value="settings"><NotificationSettings preferences={preferences} /></TabsContent>
    </Tabs>
  );
}
