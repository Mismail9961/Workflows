import { StatusDot } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { SAMPLE_COUNTS } from "./sample-data";

export function StatCards() {
  return (
    <ul aria-label="Status counts" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {SAMPLE_COUNTS.map((c) => (
        <li key={c.label}>
          <Card className="space-y-2 p-4">
            <p className="flex items-center gap-2 text-sm text-muted-foreground"><StatusDot status={c.status} />{c.label}</p>
            <p className="text-3xl font-semibold">{c.value}</p>
          </Card>
        </li>
      ))}
    </ul>
  );
}
