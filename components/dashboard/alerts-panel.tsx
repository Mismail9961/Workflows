import Link from "next/link";
import { AlertLink } from "@/components/notifications/alert-link";
import { StatusDot } from "@/components/ui/badge";
import { Card, CardTitle } from "@/components/ui/card";
import type { AlertRow } from "@/lib/alerts/store";

export function AlertsPanel({ alerts }: { alerts: AlertRow[] }) {
  return (
    <Card className="p-0">
      <CardTitle className="p-4 pb-2">Needs your attention</CardTitle>
      <ul className="divide-y">
        {alerts.map((a) => (
          <li key={a.id} className="flex items-start gap-3 px-4 py-3">
            <StatusDot status={a.status} className="mt-1.5" />
            <div className="min-w-0 flex-1"><p className="truncate text-sm">{a.title}</p><p className="text-xs text-muted-foreground">{a.when}</p></div>
            <AlertLink alert={a} aria-label={`Open: ${a.title}`} className="inline-flex min-h-touch items-center whitespace-nowrap text-sm font-medium underline-offset-4 hover:underline md:min-h-8">Open</AlertLink>
          </li>
        ))}
      </ul>
      <p className="border-t px-4 py-3 text-sm"><Link href="/notifications" className="underline underline-offset-4">See all notifications</Link></p>
    </Card>
  );
}
