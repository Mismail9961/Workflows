import Link from "next/link";
import type { Permission } from "@/lib/auth/member";
import { Brand } from "./brand";
import { SidebarNav } from "./sidebar-nav";

// Always dark, in both themes, so the work area reads as the focus.
export function Sidebar({ permissions }: { permissions: Permission[] }) {
  return (
    <aside aria-label="Main menu" className="fixed inset-y-0 left-0 hidden w-sidebar flex-col border-r border-neutral-800 bg-neutral-900 text-neutral-50 md:flex">
      <div className="flex h-topbar items-center px-5">
        <Link href="/dashboard" className="rounded-sm focus-visible:outline-neutral-50">
          <Brand inverse />
        </Link>
      </div>
      <SidebarNav permissions={permissions} />
    </aside>
  );
}
