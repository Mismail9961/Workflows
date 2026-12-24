"use client";

import Link from "next/link";
import { logout } from "@/app/actions/auth";
import { Avatar } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useAction } from "@/components/ui/use-action";

export function UserMenu({ name, email }: { name: string; email: string }) {
  const { run } = useAction();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger aria-label="Account menu" className="grid min-h-touch min-w-touch place-items-center rounded-full md:min-h-10 md:min-w-10">
        <Avatar name={name} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel><span className="block">{name}</span><span className="block font-normal">{email}</span></DropdownMenuLabel>
        <DropdownMenuItem asChild><Link href="/settings">Settings</Link></DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => run(logout)}>Log out</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
