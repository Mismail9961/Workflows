import type { Metadata } from "next";
import { Catalog } from "@/components/connections/catalog";
import { PageShell } from "@/components/layout/page-shell";

export const metadata: Metadata = { title: "Connections" };

export default function ConnectionsPage() {
  return (
    <PageShell title="Connections" description="The accounts your automations can use.">
      <Catalog />
    </PageShell>
  );
}
