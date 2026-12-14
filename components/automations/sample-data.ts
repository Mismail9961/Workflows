import type { Status } from "@/components/ui/badge";

// TODO(step 9): replaced by real automations and versions.
export type AutomationItem = { id: string; name: string; status: Status; label: string; lastRun: string; budget: string };

export const AUTOMATIONS: AutomationItem[] = [
  { id: "demo", name: "Weekly order summary", status: "success", label: "Live", lastRun: "Monday, 9:00", budget: "$3 of $10" },
  { id: "a2", name: "Payment failed alert", status: "success", label: "Live", lastRun: "2 min ago", budget: "$1 of $5" },
  { id: "a3", name: "Invoice sync", status: "danger", label: "Failing", lastRun: "1 hour ago", budget: "$10 of $10" },
  { id: "a4", name: "New lead to sheet", status: "waiting", label: "Waiting for approval", lastRun: "3 hours ago", budget: "$0.50 of $5" },
  { id: "a5", name: "Support digest", status: "neutral", label: "Draft", lastRun: "Never", budget: "Not set" },
];

export const VERSIONS = [
  { id: "v3", label: "Version 3", note: "Draft with unpublished edits", state: "draft" as const, when: "Today" },
  { id: "v2", label: "Version 2", note: "Added Slack message", state: "live" as const, when: "Last week" },
  { id: "v1", label: "Version 1", note: "First published version", state: "old" as const, when: "2 weeks ago" },
];
