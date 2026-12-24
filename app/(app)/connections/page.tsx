import type { Metadata } from "next";
import { Catalog } from "@/components/connections/catalog";
import { PageShell } from "@/components/layout/page-shell";
import { requirePageAccess } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Connections" };

export default async function ConnectionsPage() {
  await requirePageAccess("workflow.view");
  return (
    <PageShell title="Connections" description="The accounts your automations can use.">
      <Catalog />
    </PageShell>
  );
}
