import { Check, Loader2 } from "lucide-react";
import { NewAutomationButton } from "@/components/automations/new-button";
import { Card, CardTitle } from "@/components/ui/card";
import { BUILD_STEPS } from "./sample-data";

/** Shows the finished state. TODO(step 7): drive from the real generation job. */
export function BuildProgress({ finished }: { finished: boolean }) {
  return (
    <Card className="mx-auto max-w-md space-y-4" role="status" aria-live="polite">
      <CardTitle>{finished ? "Preview finished" : "Building your automation…"}</CardTitle>
      <ul className="space-y-2">
        {BUILD_STEPS.map((s) => (
          <li key={s} className="flex items-center gap-2 text-sm">
            {finished ? <Check className="size-4 text-success" aria-hidden /> : <Loader2 className="size-4 animate-spin" aria-hidden />}
            {s}
          </li>
        ))}
      </ul>
      {finished && (
        <>
          <p className="text-sm text-muted-foreground">This is a preview: the AI builder is not connected yet, so nothing was created. You can build it yourself for now.</p>
          <NewAutomationButton variant="primary" className="w-full" />
        </>
      )}
    </Card>
  );
}
