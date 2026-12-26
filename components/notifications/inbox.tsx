"use client";

import { Bell } from "lucide-react";
import { readAlerts } from "@/app/actions/alerts";
import { StatusDot } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { useToastAction } from "@/components/ui/use-toast-action";
import type { AlertRow } from "@/lib/alerts/store";
import { cn } from "@/lib/utils";
import { AlertLink } from "./alert-link";

export function Inbox({ alerts }: { alerts: AlertRow[] }) {
  const { pending, run } = useToastAction();
  const unread = alerts.filter((n) => n.unread).length;
  if (alerts.length === 0) return <EmptyState icon={Bell} title="You are all caught up" description="Alerts about failed runs, approvals and budgets show up here." action={{ href: "/runs", label: "View runs" }} />;
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between"><p className="text-sm text-muted-foreground" aria-live="polite">{unread} unread</p><Button variant="ghost" size="sm" disabled={unread === 0} loading={pending} onClick={() => run(() => readAlerts(), "All read")}>Mark all as read</Button></div>
      <ul className="divide-y rounded-lg border">
        {alerts.map((n) => (
          <li key={n.id}>
            <AlertLink alert={n} className="flex items-start gap-3 p-4 transition-colors duration-fast hover:bg-surface">
              <StatusDot status={n.unread ? n.status : "neutral"} className="mt-1.5" />
              <div className="min-w-0 flex-1 break-words"><p className={cn("text-sm", n.unread ? "font-semibold" : "font-medium")}>{n.title}{n.unread && <span className="sr-only"> (unread)</span>}</p><p className="text-sm text-muted-foreground">{n.text}</p></div>
              <p className="shrink-0 text-xs text-muted-foreground">{n.when}</p>
            </AlertLink>
          </li>
        ))}
      </ul>
    </div>
  );
}
