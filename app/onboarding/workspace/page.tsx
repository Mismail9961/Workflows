import type { Metadata } from "next";
import { WorkspaceForm } from "@/components/auth/workspace-form";
import { requireUser } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Create your workspace" };

export default async function Page() {
  await requireUser();
  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold">Create your workspace</h1>
        <p className="text-muted-foreground">A workspace keeps your automations, connections and team together.</p>
      </div>
      <WorkspaceForm />
    </div>
  );
}
