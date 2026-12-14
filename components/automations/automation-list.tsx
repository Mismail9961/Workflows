"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Blocks } from "lucide-react";
import { AUTOMATIONS } from "./sample-data";

export function AutomationList() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const shown = AUTOMATIONS.filter((a) => a.name.toLowerCase().includes(query.toLowerCase()) && (filter === "all" || a.status === filter));
  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input aria-label="Search automations" placeholder="Search automations" className="pl-9" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <Select value={filter} onValueChange={setFilter}>
          <SelectTrigger aria-label="Filter by status" className="sm:w-48"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem><SelectItem value="success">Live</SelectItem>
            <SelectItem value="danger">Failing</SelectItem><SelectItem value="waiting">Waiting</SelectItem><SelectItem value="neutral">Draft</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {shown.length === 0 ? (
        <EmptyState icon={Blocks} title="No matches" description="Try a different search or filter." />
      ) : (
        <ul className="space-y-3" aria-live="polite">
          {shown.map((a) => (
            <li key={a.id}>
              <Card interactive className="p-0">
                <Link href={`/automations/${a.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg p-4">
                  <div className="min-w-0 flex-1 basis-48">
                    <p className="truncate font-medium">{a.name}</p>
                    <p className="text-sm text-muted-foreground">Last run: {a.lastRun}</p>
                  </div>
                  <p className="text-sm text-muted-foreground">{a.budget}</p>
                  <Badge status={a.status}>{a.label}</Badge>
                </Link>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
