import type { Status } from "@/components/ui/badge";
import type { RunStep } from "@/components/platform/run-row";

// TODO(step 6): replaced by real runs, timelines and redacted logs.
export type RunItem = { id: string; name: string; status: Status; label: string; when: string; duration: string };

export const RUNS: RunItem[] = [
  { id: "r1", name: "Invoice sync", status: "danger", label: "Failed", when: "1 hour ago", duration: "5.0 s" },
  { id: "r2", name: "Payment failed alert", status: "running", label: "Running", when: "Just now", duration: "—" },
  { id: "r3", name: "New lead to sheet", status: "waiting", label: "Waiting for approval", when: "3 hours ago", duration: "—" },
  { id: "r4", name: "Weekly order summary", status: "success", label: "Done", when: "Monday, 9:00", duration: "12 s" },
  { id: "r5", name: "Weekly order summary", status: "success", label: "Done", when: "Last Monday", duration: "11 s" },
];

export type RunKind = "failed" | "running" | "waiting" | "success";

export const RUN_META: Record<RunKind, { status: Status; label: string }> = {
  failed: { status: "danger", label: "Failed" }, running: { status: "running", label: "Running" },
  waiting: { status: "waiting", label: "Waiting for approval" }, success: { status: "success", label: "Done" },
};

export const TIMELINE: RunStep[] = [
  { name: "Every hour", status: "success", label: "Done", duration: "1 ms", detail: "Started by schedule" },
  { name: "Fetch invoices", status: "success", label: "Done", duration: "420 ms", detail: "GET /invoices → 200, 18 items" },
  { name: "Send to accounting", status: "danger", label: "Failed", duration: "4.5 s", detail: "POST /api/entries → 400 “currency is required”" },
  { name: "Post to Slack", status: "neutral", label: "Skipped", detail: "Earlier step failed" },
];

// Secrets are redacted before they are stored. Anything shown here is already safe.
export const LOGS = [
  "09:00:00.001  start       trigger=schedule attempt=1",
  "09:00:00.421  http        GET https://shop.example.com/invoices 200",
  "09:00:00.425  transform   18 items mapped",
  "09:00:04.930  http        POST https://acct.example.com/api/entries 400",
  "09:00:04.931  http        header Authorization: ••••••••",
  "09:00:04.932  error       currency is required",
  "09:00:04.933  finish      status=failed cost=$0.002",
];

export const FIX_LINES = [
  { kind: "same", text: "step: Send to accounting" },
  { kind: "same", text: "  url: https://acct.example.com/api/entries" },
  { kind: "remove", text: "  body: { amount: {{amount}} }" },
  { kind: "add", text: "  body: { amount: {{amount}}, currency: \"USD\" }" },
] as const;
