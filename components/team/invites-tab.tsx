"use client";

import { useState, type FormEvent } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/components/ui/toast";
import { INVITES, ROLES } from "./sample-data";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** TODO(step 3): send real invitations. */
export function InvitesTab() {
  const toast = useToast();
  const [error, setError] = useState<string>();
  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const email = String(new FormData(form).get("email") ?? "").trim();
    if (!EMAIL.test(email)) return setError("Enter an email address like name@company.com.");
    setError(undefined); form.reset(); toast({ title: `Invitation sent to ${email}`, status: "success" });
  }
  return (
    <div className="space-y-6">
      <Card>
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <FormField label="Email" error={error} className="flex-1"><Input name="email" type="email" autoComplete="off" /></FormField>
          <div className="space-y-1.5"><span className="text-sm font-medium">Role</span>
            <Select defaultValue="Builder"><SelectTrigger aria-label="Role" className="sm:w-36"><SelectValue /></SelectTrigger><SelectContent>{ROLES.filter((r) => r !== "Owner").map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent></Select></div>
          <Button type="submit" className="sm:mt-[1.625rem]">Send invite</Button>
        </form>
      </Card>
      <div className="space-y-2"><h2 className="text-sm font-medium">Waiting to join</h2>
        <ul className="divide-y rounded-lg border">{INVITES.map((i) => (
          <li key={i.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 p-4"><div className="flex-1 basis-44"><p className="text-sm">{i.email}</p><p className="text-sm text-muted-foreground">Sent {i.sent}</p></div><Badge status="waiting">{i.role}</Badge><Button variant="ghost" size="sm" onClick={() => toast({ title: "Invitation resent", status: "info" })}>Resend</Button></li>
        ))}</ul></div>
    </div>
  );
}
