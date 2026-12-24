import { Check } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { SectionFrame } from "./section-frame";

const INCLUDED = ["Unlimited drafts and tests", "Every step type", "Monthly budget limits", "Roles and approvals"];

// TODO: real plans and prices. Payments are outside the MVP, so no numbers are invented here.
export function Pricing() {
  return (
    <SectionFrame id="pricing" title="Pricing" intro="Simple while we are in preview." className="border-t bg-surface">
      <div className="grid max-w-4xl gap-5 md:grid-cols-2">
        <div className="flex flex-col gap-6 rounded-2xl border border-foreground bg-background p-9">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Preview</h3>
            <span className="rounded-full bg-foreground px-2.5 py-1 font-mono text-[11px] text-background">AVAILABLE</span>
          </div>
          <p className="text-6xl font-semibold tracking-[-0.04em]">Free</p>
          <ul className="space-y-3">
            {INCLUDED.map((i) => <li key={i} className="flex items-center gap-2.5"><Check className="size-4" aria-hidden />{i}</li>)}
          </ul>
          <Button asChild size="lg" className="mt-auto w-full"><Link href="/signup">Get started</Link></Button>
        </div>
        <div className="flex flex-col gap-6 rounded-2xl border bg-background p-9">
          <h3 className="text-lg font-semibold">Team</h3>
          <p className="accent text-6xl text-muted-foreground">Coming soon</p>
          <p className="leading-relaxed text-muted-foreground">Higher limits and priority support. We will announce plans before anything changes.</p>
        </div>
      </div>
    </SectionFrame>
  );
}
