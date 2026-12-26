"use client";

import Link from "next/link";
import { useState } from "react";
import { answerApproval } from "@/app/actions/runs";
import { ConfirmButton } from "@/components/runs/confirm-button";
import { DataBlock } from "@/components/runs/run-detail";
import { Card, CardTitle } from "@/components/ui/card";
import { FormField } from "@/components/ui/form-field";
import { Textarea } from "@/components/ui/textarea";
import type { ApprovalView } from "@/lib/runs/approvals";

/** Both choices ask first, because they cannot be undone. */
export function ApprovalDetail({ approval: a, canDecide }: { approval: ApprovalView; canDecide: boolean }) {
  const [comment, setComment] = useState("");
  return (
    <div className="max-w-2xl space-y-6">
      <Card className="space-y-2"><CardTitle>The question</CardTitle><p className="whitespace-pre-wrap break-words">{a.question}</p></Card>
      <Card className="space-y-3">
        <CardTitle>{a.pending ? "If you approve, this can happen" : "What came after"}</CardTitle>
        {a.willDo.length ? <ul className="list-disc space-y-1 break-words pl-5 text-sm">{a.willDo.map((w) => <li key={w}>{w}</li>)}</ul> : <p className="text-sm">Nothing outside this app changes.</p>}
      </Card>
      <DataBlock title="The data involved" text={a.data} />
      {!a.pending && <p role="status" className="text-sm">{a.outcome}. <Link href={`/runs/${a.runId}`} className="font-medium underline underline-offset-4">View the run</Link></p>}
      {a.pending && !canDecide && <p className="text-sm text-muted-foreground">Only Owners, Admins and Operators can answer this.</p>}
      {a.pending && canDecide && (
        <div className="flex flex-col gap-3 sm:flex-row">
          <ConfirmButton variant="primary" trigger="Approve" title="Approve and continue?" confirm="Approve" description="The automation carries on, and the actions listed happen for real." onConfirm={() => answerApproval(a.id, true, "")} />
          <ConfirmButton danger trigger="Reject" title="Reject this request?" confirm="Reject" description="The run stops here. Nothing listed will happen." onConfirm={() => answerApproval(a.id, false, comment)}>
            <FormField label="Reason" optional hint="Shown with the request."><Textarea value={comment} maxLength={1000} onChange={(e) => setComment(e.target.value)} /></FormField>
          </ConfirmButton>
        </div>
      )}
    </div>
  );
}
