"use client";

import { Check, Lock } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { CONNECTIONS } from "./sample-data";

/** TODO(step 8): real OAuth redirect and key test. The key is encrypted on the server and never shown again. */
export function ConnectWizard({ id }: { id: string }) {
  const conn = CONNECTIONS.find((c) => c.id === id)!;
  const [step, setStep] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const oauth = conn.kind === "oauth";

  function next(validate?: () => string | undefined) {
    const message = validate?.();
    setError(message);
    if (message) return;
    setBusy(true);
    setTimeout(() => { setBusy(false); setStep((s) => s + 1); }, 700);
  }

  return (
    <div className="max-w-xl space-y-6">
      <p className="text-sm text-muted-foreground" aria-live="polite">Step {Math.min(step, 3)} of 3</p>
      {step === 1 && (
        <Card className="space-y-4">
          <CardTitle>What {conn.name} will be able to do</CardTitle>
          <ul className="list-disc space-y-1 pl-5 text-sm">{conn.permissions.map((p) => <li key={p}>{p}</li>)}</ul>
          <p className="flex items-center gap-2 text-sm text-muted-foreground"><Lock className="size-4" aria-hidden />Your {oauth ? "permission" : "key"} is stored encrypted. You can remove it at any time.</p>
          <Button onClick={() => setStep(2)}>Continue</Button>
        </Card>
      )}
      {step === 2 && oauth && (
        <Card className="space-y-4"><CardTitle>Sign in to {conn.name}</CardTitle><CardDescription>You will go to their site to give permission, then come straight back.</CardDescription><Button loading={busy} onClick={() => next()}>Continue to {conn.name}</Button></Card>
      )}
      {step === 2 && !oauth && (
        <Card className="space-y-4">
          <FormField label="API key" hint="Paste the key from your provider. We never show it again." error={error}><Input name="key" type="password" autoComplete="off" /></FormField>
          <Button loading={busy} onClick={() => next(() => ((document.querySelector("input[name=key]") as HTMLInputElement | null)?.value.trim() ? undefined : "Paste your key to continue."))}>Save and test</Button>
        </Card>
      )}
      {step >= 3 && (
        <Card className="space-y-4" role="status"><div className="flex items-center gap-2"><Check className="size-5 text-success" aria-hidden /><CardTitle>{conn.name} is connected</CardTitle></div><p className="text-sm text-muted-foreground">The test passed. You can use it in any automation.</p><Button asChild><Link href="/connections">Back to connections</Link></Button></Card>
      )}
    </div>
  );
}
