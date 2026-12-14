"use client";

import type { ReactNode } from "react";
import { Drawer, DrawerContent, DrawerTitle } from "@/components/ui/drawer";
import { useIsDesktop } from "./use-desktop";

type PanelHostProps = { open: boolean; onOpenChange: (open: boolean) => void; title: string; inline?: boolean; children: ReactNode };

/** Side panel on large screens, touch-friendly bottom sheet on small ones. `inline` panels sit beside the canvas. */
export function PanelHost({ open, onOpenChange, title, inline, children }: PanelHostProps) {
  const desktop = useIsDesktop();
  if (desktop && inline) {
    return open ? <aside aria-label={title} className="hidden w-96 shrink-0 border-l bg-background lg:block">{children}</aside> : null;
  }
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent side={desktop ? "right" : "bottom"} closeLabel={`Close ${title.toLowerCase()}`} className="h-[85dvh] lg:h-auto">
        <DrawerTitle className="sr-only">{title}</DrawerTitle>
        {children}
      </DrawerContent>
    </Drawer>
  );
}
