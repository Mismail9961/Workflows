import type { Status } from "@/components/ui/badge";

// TODO(step 6): replace with real runs, budgets and alerts. Shown only with ?state=data.
export const SAMPLE_COUNTS: { label: string; value: number; status: Status }[] = [
  { label: "Active", value: 8, status: "success" },
  { label: "Running now", value: 2, status: "running" },
  { label: "Waiting for approval", value: 1, status: "waiting" },
  { label: "Failed in 24 hours", value: 3, status: "danger" },
];

export const SAMPLE_RUNS: { name: string; status: Status; label: string; when: string; duration: string }[] = [
  { name: "Daily sales summary", status: "success", label: "Done", when: "2 min ago", duration: "4.2 s" },
  { name: "Payment failed alert", status: "running", label: "Running", when: "Just now", duration: "—" },
  { name: "Invoice sync", status: "danger", label: "Failed", when: "1 hour ago", duration: "5.0 s" },
  { name: "New lead to sheet", status: "waiting", label: "Waiting", when: "3 hours ago", duration: "—" },
  { name: "Weekly report", status: "success", label: "Done", when: "Yesterday", duration: "12 s" },
];

export const SAMPLE_ALERTS: { status: Status; text: string; href: string; action: string }[] = [
  { status: "danger", text: "Invoice sync failed 3 times in a row.", href: "/runs", action: "View run" },
  { status: "waiting", text: "New lead to sheet needs your approval.", href: "/runs", action: "Review" },
  { status: "warning", text: "Weekly report has used 85% of its budget.", href: "/usage", action: "See budget" },
];
