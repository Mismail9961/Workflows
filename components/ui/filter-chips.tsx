"use client";

import { cn } from "@/lib/utils";

type FilterChipsProps = { label: string; options: readonly (readonly [string, string])[]; value: string; onChange: (value: string) => void };

/** A row of toggle buttons that filters a list below it. Use Tabs only when each option has its own panel. */
export function FilterChips({ label, options, value, onChange }: FilterChipsProps) {
  return (
    <div role="group" aria-label={label} className="flex gap-2 overflow-x-auto pb-1">
      {options.map(([v, text]) => (
        <button
          key={v}
          type="button"
          aria-pressed={value === v}
          onClick={() => onChange(v)}
          className={cn(
            "min-h-touch shrink-0 rounded-full border px-4 text-sm transition-colors duration-base md:min-h-9",
            value === v ? "border-primary bg-primary text-primary-foreground" : "border-border-strong hover:bg-muted",
          )}
        >
          {text}
        </button>
      ))}
    </div>
  );
}
