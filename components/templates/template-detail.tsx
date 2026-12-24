"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { TEMPLATES } from "./sample-data";

/** TODO(step 11): clone into the workspace on the server. The copy is a draft; nothing runs. */
export function TemplateDetail({ id }: { id: string }) {
  const template = TEMPLATES.find((t) => t.id === id)!;
  return (
    <div className="grid max-w-4xl gap-6 md:grid-cols-[1fr_16rem]">
      <Card className="space-y-4">
        <CardTitle>What it does</CardTitle>
        <ol className="space-y-3">{template.steps.map((s, i) => <li key={s} className="flex gap-3 text-sm"><span className="grid size-6 shrink-0 place-items-center rounded-full border text-xs">{i + 1}</span><span className="pt-0.5">{s}</span></li>)}</ol>
      </Card>
      <div className="space-y-4">
        <Card className="space-y-3"><CardTitle>You will need</CardTitle><div className="flex flex-wrap gap-1.5">{template.apps.map((a) => <Badge key={a}>{a}</Badge>)}</div></Card>
        <Button className="w-full" disabled>Use this template</Button>
        <p className="text-sm text-muted-foreground">Copying templates is not available yet.</p>
      </div>
    </div>
  );
}
