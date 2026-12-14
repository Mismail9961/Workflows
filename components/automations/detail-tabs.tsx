"use client";

import Link from "next/link";
import { BudgetMeter } from "@/components/platform/budget-meter";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Modal, ModalClose, ModalContent, ModalTrigger } from "@/components/ui/modal";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { VersionHistory } from "./version-history";

export function DetailTabs() {
  return (
    <Tabs defaultValue="overview" className="space-y-6">
      <TabsList>
        {["overview", "versions", "runs", "settings"].map((t) => <TabsTrigger key={t} value={t} className="capitalize">{t}</TabsTrigger>)}
      </TabsList>
      <TabsContent value="overview" className="grid gap-6 md:grid-cols-2">
        <Card className="space-y-3"><CardTitle>What it does</CardTitle><p className="text-sm text-muted-foreground">Every Monday at 9:00, summarises last week&apos;s orders and sends them by email and Slack.</p><Badge status="success">Live · version 2</Badge></Card>
        <Card><BudgetMeter label="Budget this month" used={3} limit={10} /></Card>
      </TabsContent>
      <TabsContent value="versions"><VersionHistory /></TabsContent>
      <TabsContent value="runs"><p className="text-sm text-muted-foreground">See every run on the <Link href="/runs" className="font-medium text-foreground underline underline-offset-4">Runs page</Link>.</p></TabsContent>
      <TabsContent value="settings" className="max-w-md space-y-6">
        <FormField label="Name"><Input defaultValue="Weekly order summary" /></FormField>
        <label className="flex items-center justify-between gap-4 text-sm">Email me when a run fails<Switch defaultChecked aria-label="Email me when a run fails" /></label>
        <Modal>
          <ModalTrigger asChild><Button variant="danger">Delete automation</Button></ModalTrigger>
          <ModalContent title="Delete this automation?" description="It stops running and moves out of your list. Past runs stay available."
            footer={<><ModalClose asChild><Button variant="outline">Cancel</Button></ModalClose><Button variant="danger">Delete</Button></>}>
            <span className="sr-only">This cannot be undone.</span>
          </ModalContent>
        </Modal>
      </TabsContent>
    </Tabs>
  );
}
