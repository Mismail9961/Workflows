import { Mail, MessageSquare, Sparkles, Table2, Users, type LucideIcon } from "lucide-react";

// TODO(step 11): real templates from the database. Uses MVP step types only.
export type Template = { id: string; icon: LucideIcon; title: string; description: string; category: string; apps: string[]; steps: string[] };

export const CATEGORIES = ["All", "Email", "Slack", "Sheets", "AI"];

export const TEMPLATES: Template[] = [
  { id: "digest", icon: Mail, title: "Daily email digest", description: "Summarise new items and email them every morning.", category: "Email", apps: ["Schedule", "AI", "Gmail"], steps: ["Every day at 8:00", "Fetch new items", "Ask AI for a summary", "Send the summary by email"] },
  { id: "alert", icon: MessageSquare, title: "Alert to Slack", description: "Post to a channel when something happens.", category: "Slack", apps: ["Webhook", "Slack"], steps: ["Receive a webhook", "Check a condition", "Post to Slack"] },
  { id: "form", icon: Table2, title: "Form answers to a sheet", description: "Save each new submission as a row.", category: "Sheets", apps: ["Webhook", "Sheets"], steps: ["Receive a webhook", "Tidy the fields", "Add a row to Sheets"] },
  { id: "triage", icon: Sparkles, title: "Sort support requests", description: "Let AI label each request and tell the right channel.", category: "AI", apps: ["Webhook", "AI", "Slack"], steps: ["Receive a webhook", "Ask AI for a label", "Choose a channel", "Post to Slack"] },
  { id: "approve", icon: Users, title: "Approve before sending", description: "Ask a person to say yes before an email goes out.", category: "Email", apps: ["Manual", "Approval", "Gmail"], steps: ["Start manually", "Ask for approval", "Send the email"] },
];
