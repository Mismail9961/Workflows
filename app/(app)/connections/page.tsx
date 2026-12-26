import type { Metadata } from "next";
import { Catalog } from "@/components/connections/catalog";
import { PageShell } from "@/components/layout/page-shell";
import { can } from "@/lib/auth/member";
import { requirePageAccess } from "@/lib/auth/session";
import { listConnections } from "@/lib/connections/store";

export const metadata: Metadata = { title: "Connections" };

const REMOVED: Record<string, string> = {
  "1": "The account was removed.",
  here: "The account was removed here, but the other service did not confirm it. To be sure, also remove this app in your account settings there.",
};

export default async function ConnectionsPage({ searchParams }: { searchParams: Promise<{ removed?: string }> }) {
  const member = await requirePageAccess("workflow.view");
  const message = REMOVED[(await searchParams).removed ?? ""];
  return (
    <PageShell title="Connections" description="The accounts your automations can use.">
      {message && <p role="status" className="mb-6 rounded-lg border p-4 text-sm">{message}</p>}
      <Catalog connections={await listConnections(member)} canConnect={can(member, "secret.connect")} />
    </PageShell>
  );
}
