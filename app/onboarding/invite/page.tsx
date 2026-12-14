import type { Metadata } from "next";
import { InviteForm } from "@/components/auth/invite-form";

export const metadata: Metadata = { title: "Invite your team" };

export default function Page() {
  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold">Invite your team</h1>
        <p className="text-muted-foreground">Automations are easier with others. You can do this later.</p>
      </div>
      <InviteForm />
    </div>
  );
}
