import type { Permission } from "@/lib/auth/member";
import type { Status } from "@/components/ui/badge";

export const ALERT_KINDS = ["failed", "approval", "budget", "paused"] as const;
export type AlertKind = (typeof ALERT_KINDS)[number];

/** Alerts go to the people who can do something about them. */
export const ALERTS: Record<AlertKind, { label: string; status: Status; audience: Permission }> = {
  failed: { label: "A run fails", status: "danger", audience: "run.execute" },
  approval: { label: "Something needs my approval", status: "waiting", audience: "approval.review" },
  budget: { label: "A budget is close to its limit", status: "warning", audience: "billing.manage" },
  paused: { label: "Automations are paused by a budget", status: "danger", audience: "billing.manage" },
};
