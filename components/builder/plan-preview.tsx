import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { FormField } from "@/components/ui/form-field";
import { Textarea } from "@/components/ui/textarea";
import { PLAN_STEPS } from "./sample-data";

type PlanPreviewProps = { onBack: () => void; onConfirm: () => void };

export function PlanPreview({ onBack, onConfirm }: PlanPreviewProps) {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Card>
        <CardTitle>Here is the plan</CardTitle>
        <CardDescription>Nothing is built or run until you confirm.</CardDescription>
        <ol className="mt-4 space-y-3">
          {PLAN_STEPS.map((s, i) => (
            <li key={s} className="flex gap-3 text-sm">
              <span className="grid size-6 shrink-0 place-items-center rounded-full border text-xs">{i + 1}</span>
              <span className="pt-0.5">{s}</span>
            </li>
          ))}
        </ol>
      </Card>
      <FormField label="Want to change something?" optional hint="Tell us in your own words, for example “send it on Fridays instead”.">
        <Textarea />
      </FormField>
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        <Button variant="ghost" onClick={onBack}>Back to questions</Button>
        <Button onClick={onConfirm}>Build this automation</Button>
      </div>
    </div>
  );
}
