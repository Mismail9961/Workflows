"use client";

import type { FormEvent } from "react";
import { newWorkspace } from "@/app/actions/settings";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { useAction } from "@/components/ui/use-action";

export function WorkspaceForm() {
  const { pending, result, run } = useAction();
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    run(() => newWorkspace(data));
  }
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      <FormField label="Workspace name" hint="Usually your team or company. You can rename it later." error={result.errors?.name ?? result.error}>
        <Input name="name" autoComplete="organization" placeholder="Acme Operations" maxLength={80} />
      </FormField>
      <div className="flex justify-end"><Button type="submit" loading={pending}>Create workspace</Button></div>
    </form>
  );
}
