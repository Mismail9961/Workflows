import { CalendarClock, CircleCheckBig, GitBranch, Globe, Hand, Hourglass, Mail, MessageSquare, Shuffle, Sparkles, Split, Table2, Webhook, type LucideIcon } from "lucide-react";

/** Kept apart from the step definitions, which the worker also loads. */
export const NODE_ICONS: Record<string, LucideIcon> = {
  "trigger.webhook": Webhook, "trigger.schedule": CalendarClock, "trigger.manual": Hand,
  "http.request": Globe, "gmail.send": Mail, "slack.message": MessageSquare, "sheets.append_row": Table2,
  "logic.if": GitBranch, "logic.switch": Split, "logic.delay": Hourglass, approval: CircleCheckBig,
  "data.transform": Shuffle, "ai.model": Sparkles,
};
