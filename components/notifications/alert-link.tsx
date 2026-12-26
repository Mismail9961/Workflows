"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { readAlerts } from "@/app/actions/alerts";
import type { AlertRow } from "@/lib/alerts/store";

/** Goes to what the alert is about and marks it as read. */
export function AlertLink({ alert, ...props }: { alert: Pick<AlertRow, "id" | "href" | "unread"> } & Omit<ComponentProps<typeof Link>, "href" | "onClick">) {
  return <Link href={alert.href} onClick={() => { if (alert.unread) void readAlerts(alert.id); }} {...props} />;
}
