"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Inbox } from "./inbox";
import { NotificationSettings } from "./notification-settings";

export function NotificationsTabs() {
  return (
    <Tabs defaultValue="inbox" className="space-y-6">
      <TabsList><TabsTrigger value="inbox">Inbox</TabsTrigger><TabsTrigger value="settings">Settings</TabsTrigger></TabsList>
      <TabsContent value="inbox"><Inbox /></TabsContent>
      <TabsContent value="settings"><NotificationSettings /></TabsContent>
    </Tabs>
  );
}
