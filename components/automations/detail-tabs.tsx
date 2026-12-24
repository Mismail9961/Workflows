"use client";

import type { FormEvent } from "react";
import { deleteAutomation, renameAutomation } from "@/app/actions/automations";
import { NODE_ICONS } from "@/components/editor/node-icons";
import { RunRows } from "@/components/runs/run-list";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Modal, ModalClose, ModalContent, ModalTrigger } from "@/components/ui/modal";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/components/ui/toast";
import { useAction } from "@/components/ui/use-action";
import type { RunRow } from "@/lib/runs/store";
import { STATUS, type AutomationRow } from "./automation-list";

export type StepSummary = { id: string; type: string; name: string; kind: string };
type DetailTabsProps = { automation: AutomationRow; steps: StepSummary[]; runs: RunRow[]; problems: number; canEdit: boolean; canDelete: boolean };

export function DetailTabs({ automation, steps, runs, problems, canEdit, canDelete }: DetailTabsProps) {
  const { label, status } = STATUS[automation.status];
  return (
    <Tabs defaultValue="overview" className="space-y-6">
      <TabsList>
        <TabsTrigger value="overview">Overview</TabsTrigger><TabsTrigger value="versions">Versions</TabsTrigger><TabsTrigger value="runs">Runs</TabsTrigger>
        {canEdit && <TabsTrigger value="settings">Settings</TabsTrigger>}
      </TabsList>
      <TabsContent value="overview" className="grid gap-6 md:grid-cols-[1fr_18rem]">
        <Card className="space-y-4">
          <CardTitle>Steps</CardTitle>
          {steps.length === 0 && <p className="text-sm text-muted-foreground">No steps yet. Open the editor to add some.</p>}
          <ol className="space-y-3">
            {steps.map((s) => {
              const Icon = NODE_ICONS[s.type];
              return (
                <li key={s.id} className="flex items-center gap-3 text-sm">
                  <span className="grid size-9 shrink-0 place-items-center rounded-md border">{Icon && <Icon className="size-4" aria-hidden />}</span>
                  <span className="min-w-0"><span className="block truncate font-medium">{s.name}</span><span className="block text-muted-foreground">{s.kind}</span></span>
                </li>
              );
            })}
          </ol>
        </Card>
        <Card className="space-y-3 self-start">
          <CardTitle>Status</CardTitle>
          <Badge status={status}>{label}</Badge>
          <p className="text-sm text-muted-foreground">Changed {automation.updated}. {problems ? `${problems} ${problems === 1 ? "thing" : "things"} to fix before it can be published.` : "Every step is set up."}</p>
        </Card>
      </TabsContent>
      <TabsContent value="versions"><p className="text-sm text-muted-foreground">No published versions yet. Each time you publish, that version is kept here.</p></TabsContent>
      <TabsContent value="runs">{runs.length ? <RunRows runs={runs} /> : <p className="text-sm text-muted-foreground">It has not run yet. Open the editor and press Test.</p>}</TabsContent>
      {canEdit && <TabsContent value="settings" className="max-w-md space-y-8"><NameForm key={automation.name} id={automation.id} name={automation.name} />{canDelete && <DeleteButton id={automation.id} name={automation.name} />}</TabsContent>}
    </Tabs>
  );
}

function NameForm({ id, name }: { id: string; name: string }) {
  const toast = useToast();
  const { pending, result, run } = useAction();
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    run(() => renameAutomation(id, data), (r) => { if (r.notice) toast({ title: r.notice, status: "success" }); });
  }
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <FormField label="Name" error={result.errors?.name ?? result.error}><Input name="name" defaultValue={name} maxLength={120} /></FormField>
      <Button type="submit" loading={pending}>Save changes</Button>
    </form>
  );
}

function DeleteButton({ id, name }: { id: string; name: string }) {
  const { pending, result, run } = useAction();
  return (
    <Modal>
      <ModalTrigger asChild><Button variant="danger">Delete automation</Button></ModalTrigger>
      <ModalContent title={`Delete “${name}”?`} description="It stops, including runs in progress, and leaves your list. Past runs stay available."
        footer={<><ModalClose asChild><Button variant="outline">Cancel</Button></ModalClose><Button variant="danger" loading={pending} onClick={() => run(() => deleteAutomation(id))}>Delete</Button></>}>
        <p role={result.error ? "alert" : undefined} className="text-sm">{result.error ?? "You cannot undo this."}</p>
      </ModalContent>
    </Modal>
  );
}
