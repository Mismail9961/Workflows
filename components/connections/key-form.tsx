"use client";

import type { FormEvent } from "react";
import { connectKey } from "@/app/actions/connections";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { useAction } from "@/components/ui/use-action";
import type { KeySettings } from "@/lib/connections/types";

type KeyFormProps = { connectionId?: string; name?: string; settings?: Partial<KeySettings> };

/** The key goes straight to the server, is stored encrypted and is never sent back. */
export function KeyForm({ connectionId, name, settings }: KeyFormProps) {
  const { pending, result, run } = useAction();
  const errors = result.errors ?? {};
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    run(() => connectKey(data, connectionId));
  }
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <FormField label="Name" hint="How you will recognise it, such as Shop API." error={errors.name}><Input name="name" defaultValue={name} maxLength={80} autoComplete="off" /></FormField>
      <FormField label="Web address" hint="We call this once to test the key. The key only works with this site." error={errors.url}><Input name="url" type="url" defaultValue={settings?.url} placeholder="https://api.example.com/v1/me" autoComplete="off" /></FormField>
      <FormField label="API key" hint="Paste it from your provider. We never show it again." error={errors.key}><Input name="key" type="password" autoComplete="off" /></FormField>
      <FormField label="Header name" optional hint="Only if your provider asks for one, such as X-API-Key." error={errors.header}><Input name="header" defaultValue={settings?.prefix ? "" : settings?.header} autoComplete="off" /></FormField>
      {result.error && <p role="alert" className="text-sm text-danger">{result.error}</p>}
      <Button type="submit" loading={pending}>Test and save</Button>
    </form>
  );
}
