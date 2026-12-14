import { Bot, Globe, Mail, MessageSquare, Table2, type LucideIcon } from "lucide-react";

// TODO(step 8): real connections. OAuth for Google and Slack, API key for the rest.
export type Conn = { id: string; icon: LucideIcon; name: string; kind: "oauth" | "apikey"; status: "connected" | "needs-reconnect" | "not-connected"; account?: string; permissions: string[]; usedBy: string[] };

export const CONNECTIONS: Conn[] = [
  { id: "gmail", icon: Mail, name: "Gmail", kind: "oauth", status: "connected", account: "me@company.com", permissions: ["Send email on your behalf"], usedBy: ["Weekly order summary"] },
  { id: "sheets", icon: Table2, name: "Google Sheets", kind: "oauth", status: "connected", account: "me@company.com", permissions: ["Add rows to spreadsheets you choose"], usedBy: ["New lead to sheet"] },
  { id: "slack", icon: MessageSquare, name: "Slack", kind: "oauth", status: "needs-reconnect", account: "acme.slack.com", permissions: ["Post messages in channels you choose"], usedBy: ["Weekly order summary", "Payment failed alert"] },
  { id: "ai", icon: Bot, name: "AI provider key", kind: "apikey", status: "not-connected", permissions: ["Send text you choose to the AI provider"], usedBy: [] },
  { id: "http", icon: Globe, name: "Web service (API key)", kind: "apikey", status: "not-connected", permissions: ["Call the addresses you allow"], usedBy: [] },
];
