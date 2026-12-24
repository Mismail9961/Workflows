"use client";

import type { FormEvent } from "react";
import { savePassword, signOutOtherDevices } from "@/app/actions/settings";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { useAction } from "@/components/ui/use-action";
import { useToastAction } from "@/components/ui/use-toast-action";

/** `signedIn` is already text, such as "2 days ago". */
export type DeviceRow = { id: string; device: string; signedIn: string; current: boolean };

/** Two-step sign-in is not in the MVP. */
export function SecurityTab({ devices }: { devices: DeviceRow[] }) {
  const toast = useToast();
  const { pending, result, run } = useAction();
  const others = useToastAction();
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    run(() => savePassword(data), (r) => {
      if (!r.notice) return;
      form.reset();
      toast({ title: r.notice, status: "success" });
    });
  }
  return (
    <div className="max-w-md space-y-6">
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <FormField label="Current password" error={result.errors?.current}><Input name="current" type="password" autoComplete="current-password" /></FormField>
        <FormField label="New password" hint="At least 8 characters." error={result.errors?.next}><Input name="next" type="password" autoComplete="new-password" /></FormField>
        {result.error && <p role="alert" className="text-sm text-danger">{result.error}</p>}
        <Button type="submit" loading={pending}>Change password</Button>
      </form>
      <Card className="space-y-3">
        <CardTitle>Where you are signed in</CardTitle>
        <ul className="divide-y">
          {devices.map((d) => (
            <li key={d.id} className="flex items-center justify-between gap-4 py-3 text-sm">
              <span>{d.device}<span className="block text-muted-foreground">Signed in {d.signedIn}</span></span>
              {d.current && <Badge status="success">This device</Badge>}
            </li>
          ))}
        </ul>
        <Button variant="outline" size="sm" loading={others.pending} disabled={devices.length < 2} onClick={() => others.run(signOutOtherDevices, "Signed out everywhere else")}>Sign out other devices</Button>
      </Card>
    </div>
  );
}
