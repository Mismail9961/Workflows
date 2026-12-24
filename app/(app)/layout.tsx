import type { ReactNode } from "react";
import { BottomTabs } from "@/components/layout/bottom-tabs";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { listWorkspaces } from "@/lib/auth/member";
import { requirePageAccess, requireUser } from "@/lib/auth/session";

// Each page also checks access itself: layouts are not re-run on every navigation.
export default async function AppLayout({ children }: { children: ReactNode }) {
  const [user, member] = [await requireUser(), await requirePageAccess("workflow.view")];
  const workspaces = await listWorkspaces(user.id);
  return (
    <>
      <a href="#content" className="sr-only z-toast rounded-md bg-primary px-3 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:left-2 focus:top-2">
        Skip to content
      </a>
      <Sidebar permissions={member.permissions} />
      <div className="md:pl-sidebar">
        <Topbar user={{ name: user.name, email: user.email }} workspaces={workspaces} currentId={member.workspaceId} />
        <main id="content" className="pb-20 md:pb-0">{children}</main>
      </div>
      <BottomTabs permissions={member.permissions} />
    </>
  );
}
