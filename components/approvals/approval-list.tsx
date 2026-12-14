import { CircleCheckBig } from "lucide-react";
import Link from "next/link";
import { ErrorRetry } from "@/components/automations/error-retry";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { APPROVALS } from "./sample-data";

export type ApprovalState = "data" | "empty" | "loading" | "error";

/** Preview with /approvals?state=data|empty|loading|error. Default is empty until step 6. */
export function ApprovalList({ state }: { state: ApprovalState }) {
  if (state === "loading") return <div role="status" aria-label="Loading" className="space-y-3">{[0, 1].map((i) => <Skeleton key={i} className="h-20" />)}</div>;
  if (state === "error") return <ErrorRetry href="/approvals" />;
  if (state === "empty") return <EmptyState icon={CircleCheckBig} title="Nothing to approve" description="When an automation needs a person to say yes, it will show up here." action={{ href: "/automations", label: "View automations" }} />;
  return (
    <ul className="space-y-3">
      {APPROVALS.map((a) => (
        <li key={a.id}>
          <Card interactive className="p-0">
            <Link href={`/approvals/${a.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg p-4">
              <div className="min-w-0 flex-1 basis-48"><p className="font-medium">{a.ask}</p><p className="text-sm text-muted-foreground">{a.automation} · {a.when}</p></div>
              <Badge status="waiting">Waiting for you</Badge>
            </Link>
          </Card>
        </li>
      ))}
    </ul>
  );
}
