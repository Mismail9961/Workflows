import { Check, Loader2 } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { BUILD_STEPS } from "./sample-data";

/** Shows the finished state. TODO(step 7): drive from the real generation job. */
export function BuildProgress({ finished }: { finished: boolean }) {
  return (
    <Card className="mx-auto max-w-md space-y-4" role="status" aria-live="polite">
      <CardTitle>{finished ? "Your automation is ready to review" : "Building your automation…"}</CardTitle>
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
          <p className="text-sm text-muted-foreground">It is saved as a draft. Nothing runs until you publish.</p>
          <Button asChild className="w-full"><Link href="/editor/demo">Open in the editor</Link></Button>
        </>
      )}
    </Card>
  );
}
