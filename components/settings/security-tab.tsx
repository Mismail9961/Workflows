"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";

/** TODO(step 3): password change and session list. Two-step sign-in is not in the MVP. */
export function SecurityTab() {
  const toast = useToast();
  return (
    <div className="max-w-md space-y-6">
      <form onSubmit={(e) => { e.preventDefault(); toast({ title: "Password changed", status: "success" }); }} className="space-y-4">
        <FormField label="Current password"><Input type="password" autoComplete="current-password" /></FormField>
        <FormField label="New password" hint="At least 8 characters."><Input type="password" autoComplete="new-password" /></FormField>
        <Button type="submit">Change password</Button>
      </form>
      <Card className="space-y-3"><CardTitle>Where you are signed in</CardTitle><CardDescription>This device · Chrome · just now</CardDescription><Badge status="success">This device</Badge>
        <Button variant="outline" size="sm" onClick={() => toast({ title: "Signed out everywhere else", status: "info" })}>Sign out other devices</Button></Card>
    </div>
  );
}
