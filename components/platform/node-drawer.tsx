"use client";

import { Search } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useState } from "react";
import { Input } from "@/components/ui/input";

export type NodeOption = { id: string; label: string; description: string; icon: LucideIcon };

/** The searchable list of steps you can add. Put it inside a Drawer (right on desktop, bottom on phones). */
export function NodeDrawerList({ options, onPick }: { options: NodeOption[]; onPick: (id: string) => void }) {
  const [query, setQuery] = useState("");
  const shown = options.filter((o) => `${o.label} ${o.description}`.toLowerCase().includes(query.toLowerCase()));
  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <Input aria-label="Search steps" placeholder="Search steps" className="pl-9" value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>
      {shown.length === 0 && <p className="text-sm text-muted-foreground">No steps match “{query}”.</p>}
      <ul className="space-y-1">
        {shown.map(({ id, label, description, icon: Icon }) => (
          <li key={id}>
            <button
              type="button"
              onClick={() => onPick(id)}
              className="flex min-h-touch w-full items-center gap-3 rounded-md p-2 text-left transition-colors duration-fast hover:bg-muted active:bg-border"
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-md border"><Icon className="size-4" aria-hidden /></span>
              <span>
                <span className="block text-sm font-medium">{label}</span>
                <span className="block text-xs text-muted-foreground">{description}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
