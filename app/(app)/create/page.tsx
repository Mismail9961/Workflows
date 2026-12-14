import { Sparkles } from "lucide-react";
import type { Metadata } from "next";
import { EmptyState } from "@/components/layout/empty-state";
import { PageShell } from "@/components/layout/page-shell";

export const metadata: Metadata = { title: "Create" };

export default function CreatePage() {
  return (
    <PageShell title="Create" description="Describe what you want to automate.">
      <EmptyState
        icon={Sparkles}
        title="The builder is not ready yet"
        description="Soon you can chat here and get a working automation. Meanwhile, have a look at the templates."
        action={{ href: "/templates", label: "Browse templates" }}
      />
    </PageShell>
  );
}
