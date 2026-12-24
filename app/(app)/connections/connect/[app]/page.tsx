import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ConnectWizard } from "@/components/connections/connect-wizard";
import { CONNECTIONS } from "@/components/connections/sample-data";
import { PageShell } from "@/components/layout/page-shell";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { requirePageAccess } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Connect" };

export default async function Page({ params }: { params: Promise<{ app: string }> }) {
  await requirePageAccess("secret.connect");
  const { app: key } = await params;
  const conn = CONNECTIONS.find((c) => c.id === key);
  if (!conn) notFound();
  return (
    <PageShell title={conn.name}>
      <Breadcrumbs items={[{ label: "Connections", href: "/connections" }, { label: conn.name }]} />
      <ConnectWizard id={conn.id} />
    </PageShell>
  );
}
