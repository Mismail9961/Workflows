"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Textarea } from "@/components/ui/textarea";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** TODO(step 3): send real invitations. */
export function InviteForm() {
  const router = useRouter();
  const [error, setError] = useState<string>();
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const list = String(new FormData(event.currentTarget).get("emails") ?? "").split(/[\s,;]+/).filter(Boolean);
    const bad = list.find((e) => !EMAIL.test(e));
    if (bad) return setError(`“${bad}” is not a valid email address.`);
    router.push("/dashboard");
  }
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      <FormField error={error} label="Teammates' emails" optional hint="Separate with commas or new lines. They join as Builders; you can change roles later.">
        <Textarea name="emails" placeholder={"sam@company.com\nriya@company.com"} />
      </FormField>
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        <Button asChild variant="ghost"><Link href="/dashboard">Skip for now</Link></Button>
        <Button type="submit">Send invites</Button>
      </div>
    </form>
  );
}
