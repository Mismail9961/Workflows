import { ChecklistItem } from "@/components/platform/checklist-item";
import type { ChecklistItem as Item } from "@/lib/builder/schemas";

export function progressOf(items: Item[]) {
  const required = items.filter((i) => i.kind === "required");
  return `${required.filter((i) => i.answer).length} of ${required.length} required answers given`;
}

export function RequirementList({ items }: { items: Item[] }) {
  return (
    <div>
      <h2 className="text-sm font-medium">What we still need</h2>
      <p className="text-sm text-muted-foreground" aria-live="polite">{items.length ? progressOf(items) : "A checklist appears here after your first message."}</p>
      <ul className="mt-2 divide-y break-words">
        {items.map((i, index) => <ChecklistItem key={index} label={i.label} kind={i.kind} resolved={Boolean(i.answer)} answer={i.answer || undefined} />)}
      </ul>
    </div>
  );
}
