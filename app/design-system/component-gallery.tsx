"use client";

import { Bell, Plus, Trash2 } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge, STATUSES, StatusDot } from "@/components/ui/badge";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { FormField } from "@/components/ui/form-field";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import { Pagination } from "@/components/ui/pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/toast";
import { Inbox } from "lucide-react";
import { OverlayGallery } from "./overlay-gallery";
import { PlatformGallery } from "./platform-gallery";
import { Row, Section } from "./section";

export function ComponentGallery() {
  const toast = useToast();
  return (
    <>
      <Section title="Buttons">
        <Row label="Variants (hover, focus and press them)">
          <Button>Primary</Button><Button variant="outline">Outline</Button><Button variant="ghost">Ghost</Button>
          <Button variant="danger"><Trash2 /> Delete</Button>
        </Row>
        <Row label="Disabled, loading">
          <Button disabled>Disabled</Button><Button loading>Saving</Button>
          <IconButton label="Notifications"><Bell /></IconButton>
          <IconButton label="Add step" variant="outline"><Plus /></IconButton>
        </Row>
      </Section>
      <Section title="Form controls">
        <div className="grid gap-4 md:grid-cols-2">
          <FormField label="Name" hint="Shown in your automation list."><Input placeholder="Weekly report" /></FormField>
          <FormField label="Webhook URL" error="Enter a full address starting with https://"><Input defaultValue="example" /></FormField>
          <FormField label="Disabled"><Input disabled defaultValue="Cannot edit" /></FormField>
          <FormField label="Notes" optional><Textarea /></FormField>
        </div>
        <Row label="Checkbox, switch">
          <label className="flex items-center gap-2 text-sm"><Checkbox defaultChecked /> Checked</label>
          <label className="flex items-center gap-2 text-sm"><Checkbox /> Unchecked</label>
          <label className="flex items-center gap-2 text-sm"><Checkbox disabled /> Disabled</label>
          <label className="flex items-center gap-2 text-sm"><Switch defaultChecked aria-label="Email alerts" /> On</label>
          <label className="flex items-center gap-2 text-sm"><Switch disabled aria-label="Disabled option" /> Disabled</label>
        </Row>
      </Section>
      <Section title="Status">
        <Row>{STATUSES.map((s) => <Badge key={s} status={s}>{s}</Badge>)}<Badge>neutral</Badge></Row>
        <Row><StatusDot status="success" /> <StatusDot status="running" /> <StatusDot status="danger" /></Row>
      </Section>
      <Section title="Navigation">
        <Breadcrumbs items={[{ label: "Automations", href: "/automations" }, { label: "Weekly report" }]} />
        <Tabs defaultValue="a">
          <TabsList><TabsTrigger value="a">Overview</TabsTrigger><TabsTrigger value="b">Runs</TabsTrigger><TabsTrigger value="c" disabled>Disabled</TabsTrigger></TabsList>
          <TabsContent value="a" className="pt-4 text-sm text-muted-foreground">Overview content.</TabsContent>
          <TabsContent value="b" className="pt-4 text-sm text-muted-foreground">Runs content.</TabsContent>
        </Tabs>
        <Pagination page={2} pageCount={5} onPageChange={() => {}} />
      </Section>
      <Section title="Data">
        <Card><CardTitle>Card title</CardTitle><CardDescription>Cards use a thin border and the softest shadow.</CardDescription></Card>
        <Table aria-label="Example runs">
          <TableHead><TableRow><TableHeaderCell>Run</TableHeaderCell><TableHeaderCell>Status</TableHeaderCell><TableHeaderCell>Started</TableHeaderCell></TableRow></TableHead>
          <TableBody>
            <TableRow><TableCell>Daily summary</TableCell><TableCell><Badge status="success">Done</Badge></TableCell><TableCell>2 min ago</TableCell></TableRow>
            <TableRow><TableCell>Invoice sync</TableCell><TableCell><Badge status="danger">Failed</Badge></TableCell><TableCell>1 hour ago</TableCell></TableRow>
          </TableBody>
        </Table>
        <Row><Avatar name="Ada Lovelace" /><Avatar name="Grace Hopper" /></Row>
      </Section>
      <Section title="Feedback">
        <Row><Skeleton className="h-4 w-48" /><Skeleton className="size-10 rounded-full" /></Row>
        <EmptyState icon={Inbox} title="No runs yet" description="Runs appear here after your automation starts." action={{ href: "/create", label: "Create automation" }} />
        <ErrorState onRetry={() => toast({ title: "Retrying…", status: "info" })} />
        <Button variant="outline" onClick={() => toast({ title: "Saved", description: "Your changes are safe.", status: "success" })}>Show a toast</Button>
      </Section>
      <OverlayGallery />
      <PlatformGallery />
    </>
  );
}
