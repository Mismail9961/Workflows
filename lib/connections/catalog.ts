import type { Connector } from "@/lib/workflow/node";

type App = { connector: Connector; name: string; description: string; kind: "oauth" | "key"; permissions: string[] };

/** The services people can connect. Mirrors the `connector_catalog` table. */
export const APPS: App[] = [
  { connector: "google", name: "Google", description: "Gmail and Google Sheets", kind: "oauth", permissions: ["Send email from your Gmail address", "Read and change your Google Sheets", "See your email address"] },
  { connector: "slack", name: "Slack", description: "Messages in channels", kind: "oauth", permissions: ["Post messages in public channels", "Post in private channels it is invited to"] },
  { connector: "http", name: "Web service", description: "Any service with an API key", kind: "key", permissions: ["Send your key to the one web address you enter, and nowhere else"] },
];

export const findApp = (key: string) => APPS.find((a) => a.connector === key);
