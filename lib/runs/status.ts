import type { Status } from "@/components/ui/badge";
import { ACTIVE_STATUSES } from "@/lib/orchestrator/types";
import type { StepStatus } from "@/lib/workflow/plan";

type Shown = { label: string; status: Status };

const RUN: Record<string, Shown> = {
  queued: { label: "Starting", status: "neutral" }, validating: { label: "Starting", status: "neutral" },
  running: { label: "Running", status: "running" }, waiting: { label: "Waiting", status: "waiting" },
  approval_required: { label: "Waiting for approval", status: "waiting" }, succeeded: { label: "Done", status: "success" },
  failed: { label: "Failed", status: "danger" }, timed_out: { label: "Took too long", status: "danger" }, cancelled: { label: "Stopped", status: "neutral" },
};
const STEP: Record<StepStatus, Shown> = {
  pending: { label: "Not run", status: "neutral" }, running: { label: "Running", status: "running" },
  waiting: { label: "Waiting", status: "waiting" }, retrying: { label: "Trying again soon", status: "warning" },
  succeeded: { label: "Done", status: "success" }, failed: { label: "Failed", status: "danger" },
  skipped: { label: "Skipped", status: "neutral" }, approval_required: { label: "Waiting for approval", status: "waiting" },
  cancelled: { label: "Stopped", status: "neutral" },
};

export const showRun = (status: string): Shown => RUN[status] ?? { label: status, status: "neutral" };
export const showStep = (status: StepStatus): Shown => STEP[status];
export const isActive = (status: string) => (ACTIVE_STATUSES as readonly string[]).includes(status);
export const canRetry = (status: string) => status === "failed" || status === "timed_out";

export const DELAYED = "This is taking longer than usual to start. The worker may be busy or not running.";
