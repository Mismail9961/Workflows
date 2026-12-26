"use client";

import { ChevronRight, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { cancelRunAction, retryRunAction } from "@/app/actions/runs";
import { ModeLabel } from "@/components/platform/mode-label";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { FixView } from "@/lib/fixes/store";
import { DELAYED } from "@/lib/runs/status";
import type { RunView, StepView } from "@/lib/runs/store";
import { AiFixCard } from "./ai-fix-card";
import { AutoRefresh } from "./auto-refresh";
import { ConfirmButton } from "./confirm-button";

export function RunDetail({ run, fix, canCancel, canRetry }: { run: RunView; fix: FixView | null; canCancel: boolean; canRetry: boolean }) {
  const failed = run.steps.find((s) => s.status === "failed");
  return (
    <div className="space-y-6">
      <AutoRefresh active={run.active} />
      <div className="flex flex-wrap items-center gap-3">
        <span role="status"><Badge status={run.badge}>{run.label}</Badge></span>
        <ModeLabel mode={run.mode} />
        <p className="text-sm text-muted-foreground">Started {run.when} by {run.startedBy}{run.duration && ` · ${run.duration}`} · cost {run.cost}</p>
        <div className="flex gap-2 sm:ml-auto">
          {run.approvalId && <Button asChild><Link href={`/approvals/${run.approvalId}`}>Review request</Link></Button>}
          {run.retryable && canRetry && (
            <ConfirmButton trigger="Retry run" title="Retry this run?" confirm="Retry" description="It continues from the step that failed. Finished steps are not repeated." onConfirm={() => retryRunAction(run.id)}>
              <p className="text-sm">{run.retryEffect ? `This step may already have worked, and would then happen twice: ${run.retryEffect}` : "This step does not change anything outside, so retrying is safe."}</p>
            </ConfirmButton>
          )}
          {run.active && canCancel && (
            <ConfirmButton danger variant="danger" trigger="Cancel run" title="Cancel this run?" confirm="Cancel run" cancel="Keep running" description="No further steps start." onConfirm={() => cancelRunAction(run.id)}>
              <p className="text-sm">Finished steps stay finished. A step that is running right now may still finish.</p>
            </ConfirmButton>
          )}
        </div>
      </div>
      {run.delayed && <p role="status" className="text-sm text-muted-foreground">{DELAYED}</p>}
      {run.dataDeleted && <p className="text-sm text-muted-foreground">The details and log of this run were deleted because of its age, so it cannot be retried.</p>}
      {run.error && (
        <div className="flex gap-3 rounded-lg border border-danger/30 bg-danger/[0.06] p-4 text-sm">
          <TriangleAlert className="mt-0.5 size-4 shrink-0 text-danger" aria-hidden />
          <div>{failed && <p className="font-medium">{failed.name}</p>}<p>{run.error}</p></div>
        </div>
      )}
      {fix && <AiFixCard runId={run.id} fix={fix} />}
      <Tabs defaultValue="timeline" className="space-y-4">
        <TabsList><TabsTrigger value="timeline">Timeline</TabsTrigger><TabsTrigger value="logs">Logs</TabsTrigger></TabsList>
        <TabsContent value="timeline"><ol className="divide-y rounded-lg border">{run.steps.map((s) => <li key={s.nodeId}><StepRow step={s} /></li>)}</ol></TabsContent>
        <TabsContent value="logs" className="space-y-2">
          <p className="text-sm text-muted-foreground">Passwords and keys are hidden. Times are in UTC.</p>
          <pre aria-label="Run log" tabIndex={0} className="overflow-x-auto rounded-lg border bg-surface p-4 font-mono text-xs leading-6">{run.logs.join("\n") || "Nothing yet."}</pre>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function StepRow({ step }: { step: StepView }) {
  const line = (
    <>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium">{step.name}</span>
        <span className="block truncate text-xs text-muted-foreground">{step.kind}{step.attempt > 1 && ` · try ${step.attempt}`}{step.error && ` · ${step.error}`}</span>
      </span>
      <span className="font-mono text-xs text-muted-foreground">{step.duration}</span>
      <Badge status={step.badge}>{step.label}</Badge>
    </>
  );
  if (!step.input && !step.output) return <div className="flex items-center gap-3 py-3 pl-11 pr-4">{line}</div>;
  return (
    <details className="group">
      <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3 hover:bg-muted [&::-webkit-details-marker]:hidden">
        <ChevronRight className="size-4 shrink-0 transition-transform duration-fast group-open:rotate-90" aria-hidden />{line}
      </summary>
      <div className="grid gap-4 border-t bg-surface p-4 md:grid-cols-2">
        <DataBlock title="What it received" text={step.input} />
        <DataBlock title="What it produced" text={step.output || "Nothing yet."} />
      </div>
    </details>
  );
}

export function DataBlock({ title, text }: { title: string; text: string }) {
  return (
    <div className="min-w-0 space-y-1.5">
      <p className="text-xs font-medium">{title}</p>
      <pre tabIndex={0} aria-label={title} className="max-h-80 overflow-auto rounded-md border bg-background p-3 font-mono text-xs">{text}</pre>
    </div>
  );
}
