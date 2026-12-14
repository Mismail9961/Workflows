"use client";

import Link from "next/link";
import { Avatar } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

/** TODO(step 3): show the signed-in user and a working log out. */
export function UserMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger aria-label="Account menu" className="grid min-h-touch min-w-touch place-items-center rounded-full md:min-h-10 md:min-w-10">
        <Avatar name="You" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Signed out (preview)</DropdownMenuLabel>
        <DropdownMenuItem asChild><Link href="/settings">Settings</Link></DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild><Link href="/login">Log in</Link></DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
