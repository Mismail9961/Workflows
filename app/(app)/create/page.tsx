import type { Metadata } from "next";
import { Builder } from "@/components/builder/builder";
import { PageShell } from "@/components/layout/page-shell";

export const metadata: Metadata = { title: "Create automation" };

export default function CreatePage() {
  return (
    <PageShell title="Create automation" description="Answer a few questions. We will show you the plan before building anything.">
      <Builder />
    </PageShell>
  );
}
