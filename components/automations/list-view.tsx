import { Blocks } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorRetry } from "./error-retry";
import { AutomationList } from "./automation-list";
import { Skeleton } from "@/components/ui/skeleton";

export type ListState = "data" | "empty" | "loading" | "error";

/** Preview with /automations?state=data|empty|loading|error. Default is empty until step 9. */
export function ListView({ state }: { state: ListState }) {
  if (state === "loading") return <div role="status" aria-label="Loading" className="space-y-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-20" />)}</div>;
  if (state === "error") return <ErrorRetry href="/automations" />;
  if (state === "empty") return <EmptyState icon={Blocks} title="No automations yet" description="Create your first one, or start from a template." action={{ href: "/create", label: "Create automation" }} />;
  return <AutomationList />;
}
