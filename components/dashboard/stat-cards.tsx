import Link from "next/link";
import { StatusDot } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { RunCounts } from "@/lib/runs/store";

export function StatCards({ counts }: { counts: RunCounts }) {
  const cards = [
    { label: "In progress", value: counts.running, status: "running", href: "/runs" },
    { label: "Waiting for approval", value: counts.approvals, status: "waiting", href: "/approvals" },
    { label: "Failed in 24 hours", value: counts.failed, status: "danger", href: "/runs" },
    { label: "Done in 24 hours", value: counts.done, status: "success", href: "/runs" },
  ] as const;
  return (
    <ul aria-label="Status counts" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {cards.map((c) => (
        <li key={c.label}>
          <Card interactive className="h-full p-0">
            <Link href={c.href} className="block space-y-4 rounded-lg p-5">
              <span className="flex items-center gap-2 text-sm text-muted-foreground"><StatusDot status={c.value ? c.status : "neutral"} />{c.label}</span>
              <span className="block text-4xl font-semibold tracking-[-0.04em]">{c.value}</span>
            </Link>
          </Card>
        </li>
      ))}
    </ul>
  );
}
