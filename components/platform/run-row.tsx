import { Badge, type Status } from "@/components/ui/badge";

export type RunStep = { name: string; status: "success" | "danger" | "running" | "waiting" | "neutral"; label: string; duration?: string; detail?: string };

const line: Record<RunStep["status"], Status> = { success: "success", danger: "danger", running: "running", waiting: "waiting", neutral: "neutral" };

/** One step in a run timeline. */
export function RunTimelineRow({ step }: { step: RunStep }) {
  return (
    <li className="flex items-start gap-4 border-b py-3 last:border-0">
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{step.name}</p>
        {step.detail && <p className="mt-0.5 font-mono text-xs text-muted-foreground">{step.detail}</p>}
      </div>
      <span className="font-mono text-xs text-muted-foreground">{step.duration}</span>
      <Badge status={line[step.status]}>{step.label}</Badge>
    </li>
  );
}
