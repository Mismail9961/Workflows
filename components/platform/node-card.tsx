import type { LucideIcon } from "lucide-react";
import { StatusDot, type Status } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type NodeState = "default" | "selected" | "running" | "success" | "error" | "waiting" | "disabled";

const stateStatus: Record<NodeState, Status> = {
  default: "neutral", selected: "neutral", running: "running", success: "success", error: "danger", waiting: "waiting", disabled: "neutral",
};
const stateLabel: Record<NodeState, string> = {
  default: "Not run", selected: "Selected", running: "Running", success: "Done", error: "Failed", waiting: "Waiting", disabled: "Off",
};

type NodeCardProps = { icon: LucideIcon; title: string; subtitle?: string; state?: NodeState; note?: string; className?: string };

/** A step on the canvas. The state is written out as text, not only shown as color. `note` asks for attention instead. */
export function NodeCard({ icon: Icon, title, subtitle, state = "default", note, className }: NodeCardProps) {
  return (
    <div
      className={cn(
        "flex w-64 items-center gap-3 rounded-lg border bg-background p-3 shadow-sm transition-shadow duration-base hover:shadow",
        state === "selected" && "border-foreground ring-1 ring-foreground",
        state === "error" && "border-danger",
        state === "disabled" && "border-dashed bg-surface",
        className,
      )}
    >
      <span className="grid size-9 shrink-0 place-items-center rounded-md bg-muted"><Icon className="size-4" aria-hidden /></span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{title}</p>
        {subtitle && <p className="truncate text-xs text-muted-foreground">{subtitle}</p>}
      </div>
      <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <StatusDot status={note ? "warning" : stateStatus[state]} />
        {note ?? stateLabel[state]}
      </span>
    </div>
  );
}
