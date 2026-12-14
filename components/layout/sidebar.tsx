import Link from "next/link";
import { Brand } from "./brand";
import { SidebarNav } from "./sidebar-nav";

export function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 hidden w-sidebar border-r bg-surface md:block">
      <div className="flex h-topbar items-center border-b px-6">
        <Link href="/dashboard">
          <Brand />
        </Link>
      </div>
      <SidebarNav />
    </aside>
  );
}
