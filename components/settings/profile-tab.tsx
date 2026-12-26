"use client";

import type { FormEvent } from "react";
import { saveProfile } from "@/app/actions/settings";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { useAction } from "@/components/ui/use-action";

export function ProfileTab({ name, email }: { name: string; email: string }) {
  const toast = useToast();
  const { pending, result, run } = useAction();
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    run(() => saveProfile(data), (r) => { if (r.notice) toast({ title: r.notice, status: "success" }); });
  }
  return (
    <form onSubmit={onSubmit} noValidate className="max-w-md space-y-4">
      <FormField label="Full name" error={result.errors?.name ?? result.error}><Input name="name" defaultValue={name} autoComplete="name" maxLength={80} /></FormField>
      <FormField label="Email" hint="Your email cannot be changed yet."><Input type="email" value={email} readOnly /></FormField>
      <Button type="submit" loading={pending}>Save changes</Button>
    </form>
  );
}
