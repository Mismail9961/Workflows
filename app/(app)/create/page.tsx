import type { Metadata } from "next";
import { NewAutomationButton } from "@/components/automations/new-button";
import { Builder } from "@/components/builder/builder";
import { PageShell } from "@/components/layout/page-shell";
import { requirePageAccess } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Create automation" };

export default async function CreatePage() {
  await requirePageAccess("workflow.create");
  return (
    <PageShell title="Create automation" description="Answer a few questions. We will show you the plan before building anything." action={<NewAutomationButton />}>
      <Builder />
    </PageShell>
  );
}
