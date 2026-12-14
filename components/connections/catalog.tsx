import { ConnectionCard } from "@/components/platform/connection-card";
import { CONNECTIONS } from "./sample-data";

export function Catalog() {
  return (
    <ul className="grid gap-3 lg:grid-cols-2">
      {CONNECTIONS.map(({ id, icon, name, status, account }) => (
        <li key={id}><ConnectionCard icon={icon} name={name} account={account} status={status} href={status === "connected" ? `/connections/${id}` : status === "needs-reconnect" ? `/connections/${id}` : `/connections/connect/${id}`} /></li>
      ))}
    </ul>
  );
}
