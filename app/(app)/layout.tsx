import type { ReactNode } from "react";
import { BottomTabs } from "@/components/layout/bottom-tabs";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";

// TODO(step 3): require a signed-in user here.
export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <a href="#content" className="sr-only z-toast rounded-md bg-primary px-3 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:left-2 focus:top-2">
        Skip to content
      </a>
      <Sidebar />
      <div className="md:pl-sidebar">
        <Topbar />
        <main id="content" className="pb-20 md:pb-0">{children}</main>
      </div>
      <BottomTabs />
    </>
  );
}
