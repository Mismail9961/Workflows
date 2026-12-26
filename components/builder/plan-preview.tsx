"use client";

import { Loader2 } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { FormField } from "@/components/ui/form-field";
import { Textarea } from "@/components/ui/textarea";
import type { Plan } from "@/lib/builder/schemas";
import type { BuilderState } from "./use-builder";

export function PlanPreview({ state }: { state: BuilderState }) {
  const { chat, busy, error, correct, build, backToChat, openPlan } = state;
  const [change, setChange] = useState("");
  const top = useRef<HTMLDivElement>(null);
  useEffect(() => { top.current?.focus(); }, []);
  const plan = chat?.plan;

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (change.trim() && (await correct(change.trim()))) setChange("");
  }
  return (
    <div ref={top} tabIndex={-1} aria-label="Plan" role="region" className="mx-auto max-w-2xl space-y-6 outline-none">
      {plan && <PlanCard plan={plan} />}
      <p role="status" className="flex items-center gap-2 text-sm text-muted-foreground empty:hidden">
        {busy && <><Loader2 className="size-4 animate-spin" aria-hidden />{busy === "build" ? "Building your automation and checking every step. This can take a minute." : plan ? "Changing the plan…" : "Writing the plan…"}</>}
      </p>
      {error && <p role="alert" className="rounded-lg border px-4 py-3 text-sm text-danger">{error}</p>}
      {plan && (
        <form onSubmit={submit} className="space-y-3">
          <FormField label="Want to change something?" optional hint="Tell us in your own words, for example “send it on Fridays instead”.">
            <Textarea value={change} onChange={(e) => setChange(e.target.value)} maxLength={4000} />
          </FormField>
          <Button type="submit" variant="outline" disabled={!change.trim() || Boolean(busy)}>Change the plan</Button>
        </form>
      )}
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        <Button variant="ghost" onClick={backToChat} disabled={Boolean(busy)}>Back to questions</Button>
        {plan
          ? <Button onClick={build} disabled={Boolean(busy) || Boolean(change.trim())} loading={busy === "build"}>Build this automation</Button>
          : !busy && <Button onClick={openPlan}>Try again</Button>}
      </div>
      {change.trim() && !busy && <p className="text-sm text-muted-foreground sm:text-right">Send or clear your change before building.</p>}
    </div>
  );
}

function PlanCard({ plan }: { plan: Plan }) {
  return (
    <Card className="break-words">
      <CardTitle>{plan.title}</CardTitle>
      <CardDescription>Nothing is built or run until you confirm.</CardDescription>
      <ol className="mt-4 space-y-3">
        {plan.steps.map((s, i) => (
          <li key={i} className="flex gap-3 text-sm">
            <span className="grid size-6 shrink-0 place-items-center rounded-full border text-xs">{i + 1}</span>
            <span className="min-w-0 pt-0.5">{s}</span>
          </li>
        ))}
      </ol>
      <dl className="mt-6 space-y-4 border-t pt-4 text-sm">
        <Detail title="Needs approval" lines={plan.approvals} none="Nothing. Every step runs by itself." />
        <Detail title="Accounts to connect" lines={plan.accounts} none="None" />
        <Detail title="If something fails" lines={[plan.onFailure]} />
        {plan.assumptions.length > 0 && <Detail title="We assumed" lines={plan.assumptions} />}
      </dl>
    </Card>
  );
}

function Detail({ title, lines, none }: { title: string; lines: string[]; none?: string }) {
  return (
    <div>
      <dt className="font-medium">{title}</dt>
      {(lines.length ? lines : [none]).map((l, i) => <dd key={i} className="text-muted-foreground">{l}</dd>)}
    </div>
  );
}
