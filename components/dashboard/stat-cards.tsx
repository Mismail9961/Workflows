import { StatusDot } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { SAMPLE_COUNTS } from "./sample-data";

export function StatCards() {
  return (
    <ul aria-label="Status counts" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {SAMPLE_COUNTS.map((c) => (
        <li key={c.label}>
          <Card interactive className="space-y-4 p-5">
            <p className="flex items-center gap-2 text-sm text-muted-foreground"><StatusDot status={c.status} />{c.label}</p>
            <p className="text-4xl font-semibold tracking-[-0.04em]">{c.value}</p>
          </Card>
        </li>
      ))}
    </ul>
  );
}
