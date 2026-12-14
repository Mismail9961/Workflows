"use client";

import { RunTimelineRow } from "@/components/platform/run-row";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Modal, ModalClose, ModalContent, ModalTrigger } from "@/components/ui/modal";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/components/ui/toast";
import { AiFixCard } from "./ai-fix-card";
import { LogViewer } from "./log-viewer";
import { RUN_META, TIMELINE, type RunKind } from "./sample-data";

function Confirm({ trigger, title, description, action, danger, onConfirm }: { trigger: string; title: string; description: string; action: string; danger?: boolean; onConfirm: () => void }) {
  return (
    <Modal>
      <ModalTrigger asChild><Button variant={danger ? "danger" : "outline"}>{trigger}</Button></ModalTrigger>
      <ModalContent title={title} description={description} footer={<><ModalClose asChild><Button variant="outline">Keep as is</Button></ModalClose><ModalClose asChild><Button variant={danger ? "danger" : "primary"} onClick={onConfirm}>{action}</Button></ModalClose></>}>
        <span className="sr-only">Confirm</span>
      </ModalContent>
    </Modal>
  );
}

/** TODO(step 6): real run data and actions. Retry and cancel ask first because steps can have real effects. */
export function RunDetail({ kind }: { kind: RunKind }) {
  const toast = useToast();
  const meta = RUN_META[kind];
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <Badge status={meta.status}>{meta.label}</Badge>
        <p className="text-sm text-muted-foreground">Started 1 hour ago · 5.0 s · cost $0.002</p>
        <div className="flex gap-2 sm:ml-auto">
          {kind === "failed" && <Confirm trigger="Retry run" title="Retry this run?" description="It starts again from the step that failed. Steps that send emails or messages may do so again." action="Retry" onConfirm={() => toast({ title: "Retry started", status: "info" })} />}
          {kind === "running" && <Confirm danger trigger="Cancel run" title="Cancel this run?" description="Steps already finished stay finished. Any step in progress is stopped." action="Cancel run" onConfirm={() => toast({ title: "Run cancelled", status: "warning" })} />}
        </div>
      </div>
      {kind === "failed" && <AiFixCard />}
      <Tabs defaultValue="timeline" className="space-y-4">
        <TabsList><TabsTrigger value="timeline">Timeline</TabsTrigger><TabsTrigger value="logs">Logs</TabsTrigger></TabsList>
        <TabsContent value="timeline"><ul className="rounded-lg border px-4">{TIMELINE.map((s) => <RunTimelineRow key={s.name} step={s} />)}</ul></TabsContent>
        <TabsContent value="logs"><LogViewer /></TabsContent>
      </Tabs>
    </div>
  );
}
