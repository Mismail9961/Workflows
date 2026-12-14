import { ChecklistItem } from "@/components/platform/checklist-item";
import { REQUIREMENTS } from "./sample-data";

export function RequirementList() {
  const required = REQUIREMENTS.filter((r) => r.kind === "required");
  const done = required.filter((r) => r.resolved).length;
  return (
    <div>
      <h2 className="text-sm font-medium">What we still need</h2>
      <p className="text-sm text-muted-foreground" aria-live="polite">{done} of {required.length} required answers given</p>
      <ul className="mt-2 divide-y">
        {REQUIREMENTS.map((r) => <ChecklistItem key={r.label} {...r} />)}
      </ul>
    </div>
  );
}
