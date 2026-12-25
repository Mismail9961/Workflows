import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ConnectionDetail } from "@/components/connections/connection-detail";
import { PageShell } from "@/components/layout/page-shell";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { can } from "@/lib/auth/member";
import { idSchema } from "@/lib/auth/schemas";
import { requirePageAccess } from "@/lib/auth/session";
import { getConnection } from "@/lib/connections/store";
import { timeAgo } from "@/lib/format";

export const metadata: Metadata = { title: "Connection" };

type PageProps = { params: Promise<{ id: string }>; searchParams: Promise<{ connected?: string }> };

export default async function Page({ params, searchParams }: PageProps) {
  const member = await requirePageAccess("workflow.view");
  const { id } = await params;
  const found = idSchema.safeParse(id).success ? await getConnection(member, id) : null;
  if (!found) notFound();
  const { lastTestedAt, ...connection } = found;
  return (
    <PageShell title={connection.name}>
      <Breadcrumbs items={[{ label: "Connections", href: "/connections" }, { label: connection.name }]} />
      <ConnectionDetail connection={connection} tested={lastTestedAt && timeAgo(lastTestedAt)} justConnected={(await searchParams).connected === "1"}
        canConnect={can(member, "secret.connect")} canRemove={can(member, "secret.revoke")} />
    </PageShell>
  );
}
