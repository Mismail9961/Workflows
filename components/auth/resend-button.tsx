"use client";

import { resendConfirmation } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { useAction } from "@/components/ui/use-action";

export function ResendButton() {
  const { pending, result, run } = useAction();
  return (
    <div className="space-y-2">
      <Button variant="outline" className="w-full" loading={pending} onClick={() => run(resendConfirmation)}>Resend email</Button>
      {result.error && <p role="alert" className="text-sm text-danger">{result.error}</p>}
      {result.notice && <p role="status" className="text-sm text-muted-foreground">{result.notice}</p>}
    </div>
  );
}
