"use client";

import { Blocks, Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Badge, type Status } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { AutomationStatus } from "@/lib/automations/store";

/** `updated` is already text, such as "2 days ago". */
export type AutomationRow = { id: string; name: string; status: AutomationStatus; updated: string };

export const STATUS: Record<AutomationStatus, { label: string; status: Status }> = {
  draft: { label: "Draft", status: "neutral" }, active: { label: "Live", status: "success" },
  paused: { label: "Paused", status: "waiting" }, budget_paused: { label: "Paused: budget reached", status: "warning" },
};

export function AutomationList({ items }: { items: AutomationRow[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const shown = items.filter((a) => a.name.toLowerCase().includes(query.trim().toLowerCase()) && (filter === "all" || a.status === filter));
  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input aria-label="Search automations" placeholder="Search automations" className="pl-9" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <Select value={filter} onValueChange={setFilter}>
          <SelectTrigger aria-label="Filter by status" className="sm:w-56"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {Object.entries(STATUS).map(([key, s]) => <SelectItem key={key} value={key}>{s.label}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      {shown.length === 0 ? <EmptyState icon={Blocks} title="No matches" description="Try a different search or filter." /> : <AutomationRows items={shown} />}
    </div>
  );
}

export function AutomationRows({ items }: { items: AutomationRow[] }) {
  return (
    <ul className="space-y-3" aria-live="polite">
      {items.map((a) => (
        <li key={a.id}>
          <Card interactive className="p-0">
            <Link href={`/automations/${a.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg p-4">
              <div className="min-w-0 flex-1 basis-48">
                <p className="truncate font-medium">{a.name}</p>
                <p className="text-sm text-muted-foreground">Changed {a.updated}</p>
              </div>
              <Badge status={STATUS[a.status].status}>{STATUS[a.status].label}</Badge>
            </Link>
          </Card>
        </li>
      ))}
    </ul>
  );
}
