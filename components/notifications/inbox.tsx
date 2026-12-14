"use client";

import { Bell } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { StatusDot } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { cn } from "@/lib/utils";
import { INBOX } from "./sample-data";

export function Inbox() {
  const [read, setRead] = useState<string[]>([]);
  const unread = INBOX.filter((n) => n.unread && !read.includes(n.id)).length;
  if (INBOX.length === 0) return <EmptyState icon={Bell} title="You are all caught up" description="Alerts about failed runs, approvals and budgets show up here." />;
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between"><p className="text-sm text-muted-foreground" aria-live="polite">{unread} unread</p><Button variant="ghost" size="sm" disabled={unread === 0} onClick={() => setRead(INBOX.map((n) => n.id))}>Mark all as read</Button></div>
      <ul className="divide-y rounded-lg border">
        {INBOX.map((n) => {
          const isUnread = n.unread && !read.includes(n.id);
          return (
            <li key={n.id}>
              <Link href={n.href} className="flex items-start gap-3 p-4 transition-colors duration-fast hover:bg-surface">
                <StatusDot status={n.status} className="mt-1.5" />
                <div className="min-w-0 flex-1"><p className={cn("text-sm", isUnread ? "font-semibold" : "font-medium")}>{n.title}{isUnread && <span className="sr-only"> (unread)</span>}</p><p className="text-sm text-muted-foreground">{n.text}</p></div>
                <p className="shrink-0 text-xs text-muted-foreground">{n.when}</p>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
