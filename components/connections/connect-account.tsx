"use client";

import { Lock } from "lucide-react";
import { connectAccount } from "@/app/actions/connections";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { useAction } from "@/components/ui/use-action";
import type { Connector } from "@/lib/workflow/node";
import { KeyForm } from "./key-form";

type ConnectAccountProps = {
  connector: Connector; name: string; kind: "oauth" | "key"; permissions: string[];
  /** False when this app was not registered with the provider yet. */
  ready: boolean; problem?: string;
};

export function ConnectAccount({ connector, name, kind, permissions, ready, problem }: ConnectAccountProps) {
  const { pending, result, run } = useAction();
  const error = result.error ?? (pending ? undefined : problem);
  return (
    <div className="max-w-xl space-y-6">
      {error && <p role="alert" className="rounded-lg border border-danger/40 p-4 text-sm text-danger">{error}</p>}
      <Card className="space-y-4">
        <CardTitle>What this allows</CardTitle>
        <ul className="list-disc space-y-1 pl-5 text-sm">{permissions.map((p) => <li key={p}>{p}</li>)}</ul>
        <p className="flex items-start gap-2 text-sm text-muted-foreground"><Lock className="mt-0.5 size-4 shrink-0" aria-hidden />Your {kind === "oauth" ? "permission" : "key"} is stored encrypted. Everyone who builds automations in this workspace can use it, but nobody can see it.</p>
      </Card>
      <Card className="space-y-4">
        {kind === "key" && <><CardTitle>Enter your key</CardTitle><KeyForm /></>}
        {kind === "oauth" && ready && (
          <>
            <CardTitle>Sign in to {name}</CardTitle>
            <CardDescription>You will go to {name} to give permission, then come straight back.</CardDescription>
            <Button loading={pending} onClick={() => run(() => connectAccount(connector))}>Continue to {name}</Button>
          </>
        )}
        {kind === "oauth" && !ready && (
          <>
            <CardTitle>{name} is not set up yet</CardTitle>
            <CardDescription>The person who runs this app has to register it with {name} first. The steps are in the README, under “Connecting Google and Slack”.</CardDescription>
          </>
        )}
      </Card>
    </div>
  );
}
