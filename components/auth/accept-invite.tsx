"use client";

import { acceptInvite } from "@/app/actions/settings";
import { logout } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { useAction } from "@/components/ui/use-action";

export function AcceptInvite({ token, workspace }: { token: string; workspace: string }) {
  const { pending, result, run } = useAction();
  return (
    <div className="space-y-2">
      <Button className="w-full" loading={pending} onClick={() => run(() => acceptInvite(token))}>Join {workspace}</Button>
      {result.error && <p role="alert" className="text-sm text-danger">{result.error}</p>}
    </div>
  );
}

export function LogOutButton() {
  const { pending, run } = useAction();
  return <Button variant="outline" className="w-full" loading={pending} onClick={() => run(logout)}>Log out</Button>;
}
