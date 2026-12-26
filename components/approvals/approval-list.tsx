import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { ApprovalRow } from "@/lib/runs/approvals";

export function ApprovalList({ items }: { items: ApprovalRow[] }) {
  return (
    <ul className="space-y-3">
      {items.map((a) => (
        <li key={a.id}>
          <Card interactive className="p-0">
            <Link href={`/approvals/${a.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg p-4">
              <div className="min-w-0 flex-1 basis-48"><p className="line-clamp-2 break-words font-medium">{a.question}</p><p className="text-sm text-muted-foreground">{a.automation} · {a.when}</p></div>
              <Badge status="waiting">Waiting for an answer</Badge>
            </Link>
          </Card>
        </li>
      ))}
    </ul>
  );
}
