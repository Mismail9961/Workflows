import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardTitle } from "@/components/ui/card";
import { SAMPLE_RUNS } from "./sample-data";

export function RecentRuns() {
  return (
    <Card className="p-0">
      <div className="flex items-center justify-between p-4 pb-2">
        <CardTitle>Recent runs</CardTitle>
        <Link href="/runs" className="inline-flex min-h-touch items-center text-sm underline-offset-4 hover:underline md:min-h-8">View all</Link>
      </div>
      <ul className="divide-y">
        {SAMPLE_RUNS.map((r) => (
          <li key={r.name} className="flex items-center gap-3 px-4 py-3">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{r.name}</p>
              <p className="text-xs text-muted-foreground">{r.when}{r.duration !== "—" && ` · ${r.duration}`}</p>
            </div>
            <Badge status={r.status}>{r.label}</Badge>
          </li>
        ))}
      </ul>
    </Card>
  );
}
