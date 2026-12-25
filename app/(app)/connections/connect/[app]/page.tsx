import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { ConnectAccount } from "@/components/connections/connect-account";
import { PageShell } from "@/components/layout/page-shell";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { requirePageAccess } from "@/lib/auth/session";
import { findApp } from "@/lib/connections/catalog";
import { isOAuthProvider, isSetUp } from "@/lib/connections/providers";
import { PROBLEM_COOKIE } from "@/lib/connections/types";

export const metadata: Metadata = { title: "Connect" };

export default async function Page({ params }: { params: Promise<{ app: string }> }) {
  await requirePageAccess("secret.connect");
  const app = findApp((await params).app);
  if (!app) notFound();
  const { connector, name, kind, permissions } = app;
  return (
    <PageShell title={`Connect ${name}`}>
      <Breadcrumbs items={[{ label: "Connections", href: "/connections" }, { label: name }]} />
      <ConnectAccount connector={connector} name={name} kind={kind} permissions={permissions}
        ready={!isOAuthProvider(connector) || isSetUp(connector)} problem={(await cookies()).get(PROBLEM_COOKIE)?.value} />
    </PageShell>
  );
}
