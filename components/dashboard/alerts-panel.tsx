import Link from "next/link";
import { StatusDot } from "@/components/ui/badge";
import { Card, CardTitle } from "@/components/ui/card";
import { SAMPLE_ALERTS } from "./sample-data";

export function AlertsPanel() {
  return (
    <Card className="p-0">
      <CardTitle className="p-4 pb-2">Needs your attention</CardTitle>
      <ul className="divide-y">
        {SAMPLE_ALERTS.map((a) => (
          <li key={a.text} className="flex items-start gap-3 px-4 py-3">
            <StatusDot status={a.status} className="mt-1.5" />
            <p className="flex-1 text-sm">{a.text}</p>
            <Link href={a.href} className="inline-flex min-h-touch items-center whitespace-nowrap text-sm font-medium underline-offset-4 hover:underline md:min-h-8">{a.action}</Link>
          </li>
        ))}
      </ul>
    </Card>
  );
}
