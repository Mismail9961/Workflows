import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

type ConnectionCardProps = {
  icon: LucideIcon; name: string; account?: string;
  status: "connected" | "needs-reconnect" | "not-connected";
  href?: string; onAction?: () => void; busy?: boolean;
};

const badge = {
  connected: { status: "success", text: "Connected", action: "Manage" },
  "needs-reconnect": { status: "danger", text: "Needs reconnecting", action: "Reconnect" },
  "not-connected": { status: "neutral", text: "Not connected", action: "Connect" },
} as const;

export function ConnectionCard({ icon: Icon, name, account, status, href, onAction, busy }: ConnectionCardProps) {
  const b = badge[status];
  return (
    <Card className="flex flex-wrap items-center gap-x-4 gap-y-3 p-4">
      <span className="grid size-10 shrink-0 place-items-center rounded-md border"><Icon className="size-5" aria-hidden /></span>
      <div className="min-w-0 flex-1 basis-40">
        <p className="truncate font-medium">{name}</p>
        <p className="truncate text-sm text-muted-foreground">{account ?? "No account linked"}</p>
      </div>
      <Badge status={b.status}>{b.text}</Badge>
      {href ? (
        <Button asChild variant="outline" size="sm"><Link href={href} aria-label={`${b.action} ${name}${account ? `, ${account}` : ""}`}>{b.action}</Link></Button>
      ) : (
        <Button variant="outline" size="sm" onClick={onAction} loading={busy}>{b.action}</Button>
      )}
    </Card>
  );
}
