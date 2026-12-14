import { Clock, Mail, MessageSquare, Sparkles, Webhook, type LucideIcon } from "lucide-react";

// TODO(step 5): replaced by the real graph from React Flow and the node registry.
export type EditorNode = { id: string; title: string; subtitle: string; icon: LucideIcon; side: boolean };

export const NODES: EditorNode[] = [
  { id: "n1", title: "Every Monday", subtitle: "Starts at 9:00", icon: Clock, side: false },
  { id: "n2", title: "Fetch orders", subtitle: "GET your shop's orders", icon: Webhook, side: false },
  { id: "n3", title: "Write summary", subtitle: "AI · short paragraph", icon: Sparkles, side: false },
  { id: "n4", title: "Send email", subtitle: "To me@company.com", icon: Mail, side: true },
  { id: "n5", title: "Post to Slack", subtitle: "#ops", icon: MessageSquare, side: true },
];

export const STEP_OPTIONS = [
  { id: "http", label: "HTTP request", description: "Call any web address", icon: Webhook },
  { id: "ai", label: "AI step", description: "Summarise or write text", icon: Sparkles },
  { id: "slack", label: "Slack message", description: "Post to a channel", icon: MessageSquare },
  { id: "gmail", label: "Send email", description: "Send with Gmail", icon: Mail },
  { id: "delay", label: "Wait", description: "Pause before the next step", icon: Clock },
];

export type Mode = "mock" | "live";

export const MOCK_RESULTS = [
  { name: "Every Monday", status: "success", label: "Done", duration: "1 ms", detail: "Started by test" },
  { name: "Fetch orders", status: "success", label: "Done", duration: "84 ms", detail: "12 sample orders" },
  { name: "Write summary", status: "success", label: "Done", duration: "1.2 s", detail: "“12 orders, $1,420 total…”" },
  { name: "Send email", status: "success", label: "Done", duration: "6 ms", detail: "Not sent (mock)" },
  { name: "Post to Slack", status: "success", label: "Done", duration: "5 ms", detail: "Not posted (mock)" },
] as const;

export const PUBLISH_CHECKS = [
  { label: "Every step is set up", state: "ok", hint: "" },
  { label: "Slack and Gmail are connected", state: "ok", hint: "" },
  { label: "A live test has passed", state: "warn", hint: "Recommended. Mock tests do not touch real accounts." },
  { label: "A monthly budget is set", state: "ok", hint: "" },
] as const;
