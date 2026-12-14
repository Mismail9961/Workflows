"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

/** TODO(step 3): call the real resend endpoint. */
export function ResendButton() {
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  return (
    <div className="space-y-2">
      <Button variant="outline" className="w-full" loading={loading} onClick={() => { setLoading(true); setTimeout(() => { setLoading(false); setSent(true); }, 600); }}>
        Resend email
      </Button>
      {sent && <p role="status" className="text-sm text-muted-foreground">A new email is on its way.</p>}
    </div>
  );
}
