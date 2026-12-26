"use client";

import { Code, Database, LayoutTemplate, LifeBuoy, Mail, Search, TrendingUp, Users, type LucideIcon } from "lucide-react";
import { useState } from "react";
import { TemplateCard } from "@/components/platform/template-card";
import { EmptyState } from "@/components/ui/empty-state";
import { FilterChips } from "@/components/ui/filter-chips";
import { Input } from "@/components/ui/input";
import type { TemplateRow } from "@/lib/templates/store";

const ICONS: Record<string, LucideIcon> = { Email: Mail, Sales: Users, Developer: Code, Reports: TrendingUp, Support: LifeBuoy, Data: Database };

export function TemplateGallery({ templates }: { templates: TemplateRow[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const categories = ["All", ...new Set(templates.map((t) => t.category))];
  const words = query.trim().toLowerCase();
  const shown = templates.filter((t) => (category === "All" || t.category === category) && `${t.name} ${t.description} ${t.apps.join(" ")}`.toLowerCase().includes(words));
  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <Input aria-label="Search templates" placeholder="Search templates" className="pl-9" value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>
      <FilterChips label="Categories" options={categories.map((c) => [c, c] as const)} value={category} onChange={setCategory} />
      {shown.length === 0 ? (
        <EmptyState icon={Search} title="No templates match" description="Try another word, or describe what you need and we will build it." action={{ href: "/create", label: "Create automation" }} />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-live="polite">
          {shown.map((t) => <li key={t.slug}><TemplateCard href={`/templates/${t.slug}`} icon={ICONS[t.category] ?? LayoutTemplate} title={t.name} description={t.description} apps={t.apps} /></li>)}
        </ul>
      )}
    </div>
  );
}
