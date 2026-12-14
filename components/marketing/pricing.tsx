import { Check } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SectionFrame } from "./section-frame";

const INCLUDED = ["Unlimited drafts and tests", "Every step type", "Monthly budget limits", "Roles and approvals"];

// TODO: real plans and prices. Payments are outside the MVP, so no numbers are invented here.
export function Pricing() {
  return (
    <SectionFrame id="pricing" title="Pricing" intro="Simple while we are in preview.">
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="space-y-4 border-foreground">
          <h3 className="text-lg font-medium">Preview</h3>
          <p className="text-3xl font-semibold">Free</p>
          <ul className="space-y-2 text-sm">
            {INCLUDED.map((i) => <li key={i} className="flex items-center gap-2"><Check className="size-4 text-success" aria-hidden />{i}</li>)}
          </ul>
          <Button asChild className="w-full"><Link href="/signup">Get started</Link></Button>
        </Card>
        <Card className="space-y-4">
          <h3 className="text-lg font-medium">Team</h3>
          <p className="text-3xl font-semibold">Coming soon</p>
          <p className="text-sm text-muted-foreground">Higher limits and priority support. We will announce plans before anything changes.</p>
        </Card>
      </div>
    </SectionFrame>
  );
}
