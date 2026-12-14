"use client";

import { Search } from "lucide-react";
import { useState } from "react";
import { TemplateCard } from "@/components/platform/template-card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { FilterChips } from "@/components/ui/filter-chips";
import { CATEGORIES, TEMPLATES } from "./sample-data";

export function TemplateGallery() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const shown = TEMPLATES.filter((t) => (category === "All" || t.category === category) && `${t.title} ${t.description}`.toLowerCase().includes(query.toLowerCase()));
  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <Input aria-label="Search templates" placeholder="Search templates" className="pl-9" value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>
      <FilterChips label="Categories" options={CATEGORIES.map((c) => [c, c] as const)} value={category} onChange={setCategory} />
      {shown.length === 0 ? (
        <EmptyState icon={Search} title="No templates match" description="Try another word, or describe what you need and we will build it." action={{ href: "/create", label: "Create automation" }} />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-live="polite">
          {shown.map(({ id, icon, title, description, apps }) => <li key={id}><TemplateCard href={`/templates/${id}`} icon={icon} title={title} description={description} apps={apps} /></li>)}
        </ul>
      )}
    </div>
  );
}
