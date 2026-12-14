"use client";

import { Menu } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent, DrawerTitle, DrawerTrigger } from "@/components/ui/drawer";
import { Brand } from "./brand";
import { SidebarNav } from "./sidebar-nav";

export function MobileNav() {
  const [open, setOpen] = useState(false);
  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerTrigger asChild>
        <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open menu">
          <Menu />
        </Button>
      </DrawerTrigger>
      <DrawerContent side="left" closeLabel="Close menu">
        <div className="flex h-topbar items-center border-b px-6">
          <DrawerTitle>
            <Brand />
          </DrawerTitle>
        </div>
        <SidebarNav onNavigate={() => setOpen(false)} />
      </DrawerContent>
    </Drawer>
  );
}
