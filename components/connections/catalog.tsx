import Link from "next/link";
import { ConnectionCard } from "@/components/platform/connection-card";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { APPS } from "@/lib/connections/catalog";
import type { Connection } from "@/lib/connections/types";
import { APP_ICONS } from "./app-icons";

export function Catalog({ connections, canConnect }: { connections: Connection[]; canConnect: boolean }) {
  return (
    <div className="space-y-10">
      <section className="space-y-3">
        <h2 className="text-lg font-medium">Connected accounts</h2>
        {connections.length === 0 && (
          <p className="rounded-lg border border-dashed p-6 text-sm text-muted-foreground">
            Nothing is connected yet. {canConnect ? "Choose an app below to connect your first account." : "Ask an Owner or Admin to connect an account."}
          </p>
        )}
        {connections.length > 0 && (
          <ul className="grid gap-3 lg:grid-cols-2">
            {connections.map((c) => (
              <li key={c.id}><ConnectionCard icon={APP_ICONS[c.connector]} name={c.name} account={c.account ?? undefined} status={c.status === "connected" ? "connected" : "needs-reconnect"} href={`/connections/${c.id}`} /></li>
            ))}
          </ul>
        )}
      </section>
      {canConnect && (
        <section className="space-y-3">
          <h2 className="text-lg font-medium">Add an account</h2>
          <ul className="grid gap-3 lg:grid-cols-3">
            {APPS.map(({ connector, name, description }) => {
              const Icon = APP_ICONS[connector];
              return (
                <li key={connector}>
                  <Card className="flex flex-wrap items-center gap-x-4 gap-y-3 p-4">
                    <span className="grid size-10 shrink-0 place-items-center rounded-md border"><Icon className="size-5" aria-hidden /></span>
                    <div className="min-w-0 flex-1 basis-32"><p className="font-medium">{name}</p><p className="text-sm text-muted-foreground">{description}</p></div>
                    <Button asChild variant="outline" size="sm"><Link href={`/connections/connect/${connector}`} aria-label={`Connect ${name}`}>Connect</Link></Button>
                  </Card>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
