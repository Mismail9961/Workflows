import type { Data } from "@/lib/workflow/node";
import { NODE_DEFINITIONS } from "@/lib/workflow/registry";
import { NODE_ICONS } from "./node-icons";

// TODO(step 5): replaced by the saved draft and React Flow. The forms and their checks are already the real ones.
export type EditorNode = { id: string; type: string; title: string; config: Data; side: boolean };

export const NODES: EditorNode[] = [
  { id: "n1", type: "trigger.schedule", title: "Every Monday", side: false, config: { cron: "0 9 * * 1", timezone: "UTC" } },
  { id: "n2", type: "http.request", title: "Fetch orders", side: false, config: { method: "GET", url: "https://api.example.com/orders", headers: {}, body: "", connectionId: "" } },
  { id: "n3", type: "ai.model", title: "Write summary", side: false, config: { prompt: "Summarise these orders in one short paragraph: {{body}}", saveAs: "summary" } },
  { id: "n4", type: "gmail.send", title: "Send email", side: true, config: { connectionId: "", to: "me@company.com", subject: "Weekly orders", body: "{{summary}}" } },
  { id: "n5", type: "slack.message", title: "Post to Slack", side: true, config: { connectionId: "", channel: "#ops", text: "{{summary}}" } },
];

export const STEP_OPTIONS = NODE_DEFINITIONS.map((n) => ({ id: n.type, label: n.name, description: n.description, icon: NODE_ICONS[n.type]! }));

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
