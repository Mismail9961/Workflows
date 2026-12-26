"use client";

import Link from "next/link";
import { pauseAutomation, replaceWebhookAddress, resumeAutomation, runAutomation } from "@/app/actions/publishing";
import { ConfirmButton } from "@/components/runs/confirm-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { CopyField } from "@/components/ui/copy-field";
import { useToastAction } from "@/components/ui/use-toast-action";
import type { StartKind } from "@/lib/workflow/effects";
import { STATUS, type AutomationRow } from "./automation-list";

export type Live = { version: number; start: StartKind; actions: string[]; /** Already text. */ nextRun: string | null; webhookUrl: string | null };
export type LiveRights = { pause: boolean; resume: boolean; run: boolean; publish: boolean };
type LiveCardProps = { automation: AutomationRow; live: Live | null; changed: boolean; problems: number; can: LiveRights };

/** Whether it is live, what starts it, and the switch to stop it. */
export function LiveCard({ automation: { id, status, updated }, live, changed, problems, can }: LiveCardProps) {
  const toggle = useToastAction();
  const isLive = status === "active";
  return (
    <Card className="space-y-4 self-start">
      <CardTitle>Status</CardTitle>
      <div className="flex flex-wrap items-center gap-2"><Badge status={STATUS[status].status}>{STATUS[status].label}</Badge>{live && <span className="text-sm text-muted-foreground">Version {live.version}</span>}</div>
      {!live && <p className="text-sm text-muted-foreground">Changed {updated}. {problems ? `${problems} ${problems === 1 ? "thing" : "things"} to fix before it can be published.` : "Every step is set up. Publish it from the editor."}</p>}
      {live && changed && <p className="text-sm text-muted-foreground">Your draft has changes that are not published yet.</p>}
      {status === "budget_paused" && <p className="text-sm text-muted-foreground">There is not enough budget left this month, so nothing starts. <Link href="/usage" className="text-foreground underline underline-offset-4">Open usage and budgets</Link></p>}
      {live && status === "paused" && <p className="text-sm text-muted-foreground">Nothing starts while it is paused.</p>}
      {isLive && live?.start === "schedule" && <p className="text-sm">{live.nextRun ? `Runs next on ${live.nextRun}.` : "It has no more times to run."}</p>}
      {live?.start === "webhook" && live.webhookUrl && (
        <CopyField label="Web address" value={live.webhookUrl} hint="Other apps send JSON here with POST. Anyone with this address can start it, so keep it private." />
      )}
      <div className="flex flex-wrap gap-2 empty:hidden">
        {live?.webhookUrl && can.publish && (
          <ConfirmButton trigger="Make a new address" title="Make a new address?" confirm="Make new address" description="The current address stops working at once." onConfirm={() => replaceWebhookAddress(id)}>
            <p className="text-sm">Every app that uses the current address needs the new one.</p>
          </ConfirmButton>
        )}
        {isLive && live?.start === "manual" && can.run && (
          <ConfirmButton trigger="Run now" title="Run it now?" confirm="Run for real" description={live.actions.length ? "These real actions can happen:" : "It changes nothing outside this app."} onConfirm={() => runAutomation(id)}>
            <ul className="list-disc space-y-1 break-words pl-5 text-sm">{live.actions.map((a, i) => <li key={i}>{a}</li>)}</ul>
          </ConfirmButton>
        )}
        {isLive && can.pause && <Button variant="outline" loading={toggle.pending} onClick={() => toggle.run(() => pauseAutomation(id), "Paused")}>Pause</Button>}
        {status === "paused" && can.resume && <Button loading={toggle.pending} onClick={() => toggle.run(() => resumeAutomation(id), "Live again")}>Resume</Button>}
      </div>
    </Card>
  );
}
