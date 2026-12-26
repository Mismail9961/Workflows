"use client";

import { useState } from "react";
import { saveRetention } from "@/app/actions/settings";
import { ConfirmButton } from "@/components/runs/confirm-button";
import { FormField } from "@/components/ui/form-field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DATA_DAYS, HISTORY_DAYS, type Retention } from "@/lib/team/retention-days";

const inWords = (days: number) => (days === 1 ? "1 day" : days === 365 ? "1 year" : `${days} days`);

export function RetentionTab({ saved }: { saved: Retention }) {
  const [now, setNow] = useState(saved);
  const pick = (key: keyof Retention, label: string, hint: string, options: readonly number[]) => (
    <FormField label={label} hint={hint}>
      <Select value={String(now[key])} onValueChange={(v) => setNow({ ...now, [key]: Number(v) })}>
        <SelectTrigger aria-label={label}><SelectValue /></SelectTrigger>
        <SelectContent>{options.map((d) => <SelectItem key={d} value={String(d)}>{inWords(d)}</SelectItem>)}</SelectContent>
      </Select>
    </FormField>
  );
  return (
    <div className="max-w-md space-y-6">
      {pick("data", "Keep run details for", "What went through each step, and the log. A run cannot be retried without them.", DATA_DAYS)}
      {pick("history", "Keep runs for", "After this, a finished run leaves the list completely. Costs and the audit log stay.", HISTORY_DAYS)}
      <ConfirmButton variant="primary" trigger="Save changes" title="Change how long runs are kept?" confirm="Save" description="Anything older is deleted for good within the hour." onConfirm={() => saveRetention(now)}>
        <p className="text-sm">Run details: {inWords(now.data)}. Runs: {inWords(now.history)}.</p>
      </ConfirmButton>
    </div>
  );
}
