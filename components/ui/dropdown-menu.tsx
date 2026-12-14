"use client";

import * as Menu from "@radix-ui/react-dropdown-menu";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export const DropdownMenu = Menu.Root;
export const DropdownMenuTrigger = Menu.Trigger;

export function DropdownMenuContent({ className, ...props }: ComponentProps<typeof Menu.Content>) {
  return (
    <Menu.Portal>
      <Menu.Content
        sideOffset={6}
        className={cn("z-50 min-w-52 rounded-md border bg-background p-1 shadow-sm", className)}
        {...props}
      />
    </Menu.Portal>
  );
}

export function DropdownMenuItem({ className, ...props }: ComponentProps<typeof Menu.Item>) {
  return (
    <Menu.Item
      className={cn(
        "cursor-pointer select-none rounded-sm px-2 py-1.5 text-sm outline-none data-[disabled]:cursor-default data-[highlighted]:bg-muted data-[disabled]:text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}
