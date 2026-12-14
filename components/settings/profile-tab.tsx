"use client";

import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";

/** TODO(step 3): save to the signed-in user. */
export function ProfileTab() {
  const toast = useToast();
  return (
    <form onSubmit={(e) => { e.preventDefault(); toast({ title: "Profile saved", status: "success" }); }} className="max-w-md space-y-4">
      <FormField label="Full name"><Input defaultValue="Ada Lovelace" autoComplete="name" /></FormField>
      <FormField label="Email" hint="Changing it sends a confirmation link."><Input type="email" defaultValue="ada@company.com" autoComplete="email" /></FormField>
      <Button type="submit">Save changes</Button>
    </form>
  );
}
