"use client";

import * as D from "@radix-ui/react-dialog";
import { cva, type VariantProps } from "class-variance-authority";
import { X } from "lucide-react";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";
import { Button } from "./button";

export const Drawer = D.Root;
export const DrawerTrigger = D.Trigger;
export const DrawerTitle = D.Title;

const drawerVariants = cva("fixed z-modal flex flex-col bg-background shadow-lg data-[state=open]:animate-in", {
  variants: {
    side: {
      left: "inset-y-0 left-0 w-sidebar max-w-[85vw] border-r data-[state=open]:slide-in-from-left",
      right: "inset-y-0 right-0 w-96 max-w-[100vw] border-l data-[state=open]:slide-in-from-right",
      // Bottom sheet: the touch-friendly replacement for side panels on phones.
      bottom: "inset-x-0 bottom-0 max-h-[85dvh] rounded-t-xl border-t data-[state=open]:slide-in-from-bottom",
    },
  },
  defaultVariants: { side: "right" },
});

type DrawerContentProps = ComponentProps<typeof D.Content> & VariantProps<typeof drawerVariants> & { closeLabel?: string };

export function DrawerContent({ side, className, children, closeLabel = "Close", ...props }: DrawerContentProps) {
  return (
    <D.Portal>
      <D.Overlay className="fixed inset-0 z-overlay bg-overlay data-[state=open]:animate-in data-[state=open]:fade-in" />
      <D.Content aria-describedby={undefined} className={cn(drawerVariants({ side }), className)} {...props}>
        {children}
        <D.Close asChild>
          <Button variant="ghost" size="icon" aria-label={closeLabel} className="absolute right-2 top-2"><X /></Button>
        </D.Close>
      </D.Content>
    </D.Portal>
  );
}
