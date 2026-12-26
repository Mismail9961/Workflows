"use client";

import { Bell } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { readAlerts } from "@/app/actions/alerts";
import { StatusDot } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import type { AlertRow } from "@/lib/alerts/store";

/** The newest unread alerts. Opening the menu looks for newer ones. */
export function NotificationsMenu({ alerts }: { alerts: AlertRow[] }) {
  const router = useRouter();
  return (
    <DropdownMenu onOpenChange={(open) => { if (open) router.refresh(); }}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={alerts.length ? "Notifications, some unread" : "Notifications"} className="relative">
          <Bell />
          {alerts.length > 0 && <span aria-hidden className="absolute right-2 top-2 size-2 rounded-full bg-accent ring-2 ring-background" />}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80 max-w-[calc(100vw-2rem)]">
        <DropdownMenuLabel>{alerts.length ? "Unread" : "Nothing new"}</DropdownMenuLabel>
        {alerts.map((a) => (
          <DropdownMenuItem key={a.id} asChild className="h-auto items-start py-2">
            <Link href={a.href} onClick={() => void readAlerts(a.id)}>
              <StatusDot status={a.status} className="mt-1.5" />
              <span className="min-w-0 flex-1"><span className="block truncate font-medium">{a.title}</span><span className="block truncate text-xs text-muted-foreground">{a.text}</span></span>
            </Link>
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild><Link href="/notifications">See all notifications</Link></DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
