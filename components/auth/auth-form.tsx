"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";

export type AuthField = { name: string; label: string; type?: "text" | "email" | "password"; autoComplete: string; hint?: string };

type AuthFormProps = { fields: AuthField[]; submitLabel: string; notice: string };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(field: AuthField, value: string): string | undefined {
  if (!value.trim()) return `Enter your ${field.label.toLowerCase()}.`;
  if (field.type === "email" && !EMAIL.test(value)) return "Enter an email address like name@company.com.";
  if (field.type === "password" && value.length < 8) return "Use at least 8 characters.";
}

/** TODO(step 3): replace the fake submit with Auth.js. Validation messages are the real ones. */
export function AuthForm({ fields, submitLabel, notice }: AuthFormProps) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const found: Record<string, string> = {};
    for (const f of fields) {
      const message = validate(f, String(data.get(f.name) ?? ""));
      if (message) found[f.name] = message;
    }
    setErrors(found);
    setDone(false);
    if (Object.keys(found).length > 0) return;
    setLoading(true);
    setTimeout(() => { setLoading(false); setDone(true); }, 600);
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      {fields.map((f) => (
        <FormField key={f.name} label={f.label} hint={f.hint} error={errors[f.name]}>
          <Input name={f.name} type={f.type ?? "text"} autoComplete={f.autoComplete} />
        </FormField>
      ))}
      <Button type="submit" className="w-full" loading={loading}>{submitLabel}</Button>
      {done && <p role="status" className="text-sm text-muted-foreground">{notice}</p>}
    </form>
  );
}
