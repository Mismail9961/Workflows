"use client";

import type { FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { useAction } from "@/components/ui/use-action";
import type { FormResult } from "@/lib/auth/schemas";

export type AuthField = { name: string; label: string; type?: "text" | "email" | "password"; autoComplete: string; hint?: string };

type AuthFormProps = {
  action: (data: FormData) => Promise<FormResult>;
  fields: AuthField[];
  submitLabel: string;
  hidden?: Record<string, string | undefined>;
};

export function AuthForm({ action, fields, submitLabel, hidden = {} }: AuthFormProps) {
  const { pending, result, setResult, run } = useAction();

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const empty = fields.filter((f) => !String(data.get(f.name) ?? "").trim());
    if (empty.length) return setResult({ errors: Object.fromEntries(empty.map((f) => [f.name, `Enter your ${f.label.toLowerCase()}.`])) });
    run(() => action(data));
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      {Object.entries(hidden).map(([name, value]) => value && <input key={name} type="hidden" name={name} value={value} />)}
      {fields.map((f) => (
        <FormField key={f.name} label={f.label} hint={f.hint} error={result.errors?.[f.name]}>
          <Input name={f.name} type={f.type ?? "text"} autoComplete={f.autoComplete} />
        </FormField>
      ))}
      {result.error && <p role="alert" className="text-sm text-danger">{result.error}</p>}
      <Button type="submit" className="w-full" loading={pending}>{submitLabel}</Button>
      {result.notice && <p role="status" className="text-sm text-muted-foreground">{result.notice}</p>}
    </form>
  );
}
