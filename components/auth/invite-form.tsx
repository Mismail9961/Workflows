"use client";

import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { inviteTeam } from "@/app/actions/team";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Textarea } from "@/components/ui/textarea";
import { useAction } from "@/components/ui/use-action";
import { afterOnboarding } from "./goal";

export function InviteForm() {
  const router = useRouter();
  const { pending, result, run } = useAction();
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    run(() => inviteTeam(data), (r) => { if (!r.error) router.push(afterOnboarding()); });
  }
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      <FormField error={result.errors?.emails ?? result.error} label="Teammates' emails" optional hint="Separate with commas or new lines. They join as Builders; you can change roles later.">
        <Textarea name="emails" placeholder={"sam@company.com\nriya@company.com"} />
      </FormField>
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        <Button type="button" variant="ghost" onClick={() => router.push(afterOnboarding())}>Skip for now</Button>
        <Button type="submit" loading={pending}>Send invites</Button>
      </div>
    </form>
  );
}
