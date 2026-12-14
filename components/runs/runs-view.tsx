import { Activity } from "lucide-react";
import { ErrorRetry } from "@/components/automations/error-retry";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { RunList } from "./run-list";

export type ViewState = "data" | "empty" | "loading" | "error";

/** Preview with /runs?state=data|empty|loading|error. Default is empty until step 6. */
export function RunsView({ state }: { state: ViewState }) {
  if (state === "loading") return <div role="status" aria-label="Loading" className="space-y-3">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-20" />)}</div>;
  if (state === "error") return <ErrorRetry href="/runs" />;
  if (state === "empty") return <EmptyState icon={Activity} title="No runs yet" description="Publish an automation to see its runs here." action={{ href: "/automations", label: "View automations" }} />;
  return <RunList />;
}
