"use client";

import Link from "next/link";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { FilterChips } from "@/components/ui/filter-chips";
import type { RunRow } from "@/lib/runs/store";

const FILTERS = [["all", "All"], ["danger", "Failed"], ["running", "Running"], ["waiting", "Waiting"], ["success", "Done"]] as const;

export function RunList({ runs }: { runs: RunRow[] }) {
  const [filter, setFilter] = useState("all");
  const shown = runs.filter((r) => filter === "all" || r.badge === filter);
  return (
    <div className="space-y-4">
      <FilterChips label="Filter runs" options={FILTERS} value={filter} onChange={setFilter} />
      {shown.length === 0 ? <p className="text-sm text-muted-foreground">No runs match this filter.</p> : <RunRows runs={shown} />}
      {runs.length === 100 && <p className="text-sm text-muted-foreground">Showing the latest 100 runs.</p>}
    </div>
  );
}

export function RunRows({ runs }: { runs: RunRow[] }) {
  return (
    <ul className="space-y-3">
      {runs.map((r) => (
        <li key={r.id}>
          <Card interactive className="p-0">
            <Link href={`/runs/${r.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg p-4">
              <div className="min-w-0 flex-1 basis-48">
                <p className="truncate font-medium">{r.name}</p>
                <p className="text-sm text-muted-foreground">{r.mode === "mock" ? "Mock test" : "Live"} · {r.when}{r.duration && ` · ${r.duration}`}</p>
              </div>
              <Badge status={r.badge}>{r.label}</Badge>
            </Link>
          </Card>
        </li>
      ))}
    </ul>
  );
}
