import type { Status } from "@/components/ui/badge";

// TODO(step 10): real in-app and email notifications.
export const INBOX: { id: string; status: Status; title: string; text: string; when: string; unread: boolean; href: string }[] = [
  { id: "n1", status: "danger", title: "Invoice sync failed", text: "3 runs in a row failed. A fix is suggested.", when: "1 hour ago", unread: true, href: "/runs/r1" },
  { id: "n2", status: "waiting", title: "Approval needed", text: "New lead to sheet is waiting for you.", when: "3 hours ago", unread: true, href: "/approvals/p1" },
  { id: "n3", status: "warning", title: "Budget warning", text: "Weekly report has used 85% of its budget.", when: "Yesterday", unread: false, href: "/usage" },
];

export const SETTINGS = [
  { id: "failed", label: "A run fails", app: true, email: true },
  { id: "approval", label: "Something needs my approval", app: true, email: true },
  { id: "budget", label: "A budget is close to its limit", app: true, email: false },
  { id: "paused", label: "Automations are paused", app: true, email: true },
];
