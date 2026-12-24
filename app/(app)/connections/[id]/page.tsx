import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ConnectionDetail } from "@/components/connections/connection-detail";
import { CONNECTIONS } from "@/components/connections/sample-data";
import { PageShell } from "@/components/layout/page-shell";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { requirePageAccess } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Connection" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await requirePageAccess("workflow.view");
  const { id: key } = await params;
  const conn = CONNECTIONS.find((c) => c.id === key);
  if (!conn) notFound();
  return (
    <PageShell title={conn.name}>
      <Breadcrumbs items={[{ label: "Connections", href: "/connections" }, { label: conn.name }]} />
      <ConnectionDetail id={conn.id} />
    </PageShell>
  );
}
