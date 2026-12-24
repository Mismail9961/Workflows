"use client";

import { Ellipsis } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Drawer, DrawerContent, DrawerTitle, DrawerTrigger } from "@/components/ui/drawer";
import { cn } from "@/lib/utils";
import type { Permission } from "@/lib/auth/member";
import { MORE_ITEMS, TAB_ITEMS, visibleItems } from "./nav-items";

const tabClass = "flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 rounded-sm px-1 text-xs transition-colors duration-fast";

/** Phone navigation. Replaces the sidebar below the md breakpoint. */
export function BottomTabs({ permissions }: { permissions: Permission[] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const moreActive = MORE_ITEMS.some((i) => isActive(i.href));
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-topbar flex border-t bg-background pb-[env(safe-area-inset-bottom)] md:hidden">
      {visibleItems(TAB_ITEMS, permissions).map(({ href, label, icon: Icon }) => (
        <Link key={href} href={href} aria-current={isActive(href) ? "page" : undefined} className={cn(tabClass, isActive(href) ? "font-medium text-foreground" : "text-muted-foreground")}>
          <Icon className="size-5" aria-hidden />
          {label}
        </Link>
      ))}
      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerTrigger className={cn(tabClass, moreActive ? "font-medium text-foreground" : "text-muted-foreground")}>
          <Ellipsis className="size-5" aria-hidden />
          More
        </DrawerTrigger>
        <DrawerContent side="bottom" closeLabel="Close menu">
          <DrawerTitle className="px-6 pt-5 text-lg font-medium">More</DrawerTitle>
          <ul className="p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            {visibleItems(MORE_ITEMS, permissions).map(({ href, label, icon: Icon }) => (
              <li key={href}>
                <Link href={href} onClick={() => setOpen(false)} aria-current={isActive(href) ? "page" : undefined} className="flex min-h-touch items-center gap-3 rounded-md px-3 text-sm hover:bg-muted">
                  <Icon className="size-4 text-muted-foreground" aria-hidden />
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </DrawerContent>
      </Drawer>
    </nav>
  );
}
