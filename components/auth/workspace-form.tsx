"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";

/** TODO(step 3): create the workspace on the server. */
export function WorkspaceForm() {
  const router = useRouter();
  const [error, setError] = useState<string>();
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = String(new FormData(event.currentTarget).get("name") ?? "").trim();
    if (!name) return setError("Give your workspace a name.");
    router.push("/onboarding/invite");
  }
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      <FormField label="Workspace name" hint="Usually your team or company. You can rename it later." error={error}>
        <Input name="name" autoComplete="organization" placeholder="Acme Operations" />
      </FormField>
      <div className="flex justify-end"><Button type="submit">Create workspace</Button></div>
    </form>
  );
}
