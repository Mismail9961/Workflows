import { Check } from "lucide-react";
import { ArrowButton } from "@/components/ui/arrow-button";
import { SectionFrame } from "./section-frame";

const INCLUDED = ["Unlimited drafts and tests", "Every step type", "Monthly budget limits", "Roles and approvals"];

// TODO: real plans and prices. Payments are outside the MVP, so no numbers are invented here.
export function Pricing() {
  return (
    <SectionFrame id="pricing" eyebrow="Pricing" title="Simple While We Are in Preview" flush>
      <div className="grid md:grid-cols-2">
        <div className="flex flex-col gap-8 border-b p-6 md:border-b-0 md:border-r md:p-10">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs uppercase tracking-wider">Preview</span>
            <span className="flex items-center gap-1.5 bg-muted px-2 py-1 font-mono text-[11px] uppercase text-muted-foreground"><span aria-hidden className="size-1.5 bg-success" />Available now</span>
          </div>
          <h3 className="text-6xl font-medium tracking-[-0.04em]">Free</h3>
          <ul className="space-y-3">
            {INCLUDED.map((i) => <li key={i} className="flex items-center gap-3"><Check className="size-4 text-accent" aria-hidden />{i}</li>)}
          </ul>
          <ArrowButton href="/signup" className="mt-auto">Get started</ArrowButton>
        </div>
        <div className="flex flex-col gap-8 bg-surface p-6 md:p-10">
          <span className="font-mono text-xs uppercase tracking-wider">Team</span>
          <h3 className="text-6xl font-medium tracking-[-0.04em] text-muted-foreground">Coming soon</h3>
          <p className="max-w-sm leading-relaxed text-muted-foreground">Higher limits and priority support. We will announce plans before anything changes.</p>
        </div>
      </div>
    </SectionFrame>
  );
}
