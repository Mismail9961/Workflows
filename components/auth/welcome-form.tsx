"use client";

import Link from "next/link";
import { useState } from "react";
import { keepGoal } from "./goal";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Textarea } from "@/components/ui/textarea";

const EXAMPLES = ["Email me a summary of new orders every morning", "Post in Slack when a payment fails", "Add form answers to a spreadsheet"];

/** The goal waits in this tab until the workspace exists, then fills the box of the AI builder. */
export function WelcomeForm() {
  const [goal, setGoal] = useState("");
  return (
    <div className="space-y-6">
      <FormField label="Your goal" hint="One sentence is enough. You can change it later.">
        <Textarea maxLength={1000} value={goal} onChange={(e) => setGoal(e.target.value)} placeholder="For example: email me when a customer fills in my form" />
      </FormField>
      <div className="space-y-2">
        <p className="text-sm text-muted-foreground">Or start with an idea:</p>
        <ul className="flex flex-wrap gap-2">
          {EXAMPLES.map((e) => (
            <li key={e}><Button variant="outline" size="sm" className="h-auto whitespace-normal py-2 text-left" onClick={() => setGoal(e)}>{e}</Button></li>
          ))}
        </ul>
      </div>
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        <Button asChild variant="ghost"><Link href="/onboarding/workspace" onClick={() => keepGoal("")}>Skip for now</Link></Button>
        <Button asChild><Link href="/onboarding/workspace" onClick={() => keepGoal(goal)}>Continue</Link></Button>
      </div>
    </div>
  );
}
