import type { Status } from "@/components/ui/badge";

// TODO(step 10): replaced by real alerts.
export const SAMPLE_ALERTS: { status: Status; text: string; href: string; action: string }[] = [
  { status: "danger", text: "Invoice sync failed 3 times in a row.", href: "/runs", action: "View run" },
  { status: "waiting", text: "New lead to sheet needs your approval.", href: "/runs", action: "Review" },
  { status: "warning", text: "Weekly report has used 85% of its budget.", href: "/usage", action: "See budget" },
];
