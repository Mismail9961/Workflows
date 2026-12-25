"use client";

import { Sparkles } from "lucide-react";
import Link from "next/link";
import { applyFixAction, askForFixAction, dismissFixAction } from "@/app/actions/fixes";
import { DiffViewer } from "@/components/platform/diff-viewer";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { useToastAction } from "@/components/ui/use-toast-action";
import type { FixView } from "@/lib/fixes/store";
import { ConfirmButton } from "./confirm-button";

const TITLE = { none: "Not sure what went wrong?", ready: "Suggested fix", advice: "What the AI thinks", outdated: "This step was changed since", applied: "The fix is in your draft" };

/** Nothing changes until someone approves the difference they see here. */
export function AiFixCard({ runId, fix }: { runId: string; fix: FixView }) {
  const { pending, run } = useToastAction();
  const text = fix.explanation ?? {
    none: `The AI can look at the error in “${fix.step}” and suggest a change. It sees the error, the step's settings and the names of its data. Passwords and keys are hidden.`,
    outdated: `“${fix.step}” is different in your draft now. Test it in the editor to see if it works.`,
    applied: "Test it in the editor, then publish it. Retrying this run still uses the old settings.",
  }[fix.state as "none"];
  return (
    <Card className="space-y-4">
      <div className="flex items-start gap-3">
        <Sparkles className="mt-1 size-5 shrink-0" aria-hidden />
        <div className="min-w-0 break-words"><CardTitle>{TITLE[fix.state]}</CardTitle><CardDescription>{text}</CardDescription></div>
      </div>
      {fix.state === "ready" && <DiffViewer lines={fix.lines} label={`Suggested change to ${fix.step}`} />}
      <div className="flex flex-col gap-2 sm:flex-row">
        {fix.state === "none" && <Button variant="outline" loading={pending} onClick={() => run(() => askForFixAction(runId), "Done")}>Suggest a fix</Button>}
        {fix.state === "ready" && (
          <ConfirmButton variant="primary" trigger="Review and apply" title="Apply this fix?" confirm="Change the draft" description="This changes your draft. The live version stays as it is until you publish." onConfirm={() => applyFixAction(runId, fix.id!)}>
            <DiffViewer lines={fix.lines} />
          </ConfirmButton>
        )}
        {fix.id && <Button variant="ghost" loading={pending} onClick={() => run(() => dismissFixAction(fix.id!), "Suggestion dismissed")}>Dismiss</Button>}
        {fix.state !== "none" && fix.state !== "ready" && <Button asChild variant="outline"><Link href={`/editor/${fix.workflowId}`}>Open the editor</Link></Button>}
      </div>
    </Card>
  );
}
