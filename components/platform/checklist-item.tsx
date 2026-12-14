import { Check, Circle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type ChecklistItemProps = { label: string; kind: "required" | "optional" | "recommended"; resolved: boolean; answer?: string };

/** One line of the builder's requirement checklist. */
export function ChecklistItem({ label, kind, resolved, answer }: ChecklistItemProps) {
  return (
    <li className="flex min-h-touch items-start gap-3 py-2">
      {resolved ? <Check className="mt-0.5 size-4 text-success" aria-label="Done" /> : <Circle className="mt-0.5 size-4 text-subtle-foreground" aria-label="Not answered yet" />}
      <div className="flex-1">
        <p className={cn("text-sm", resolved && "text-muted-foreground")}>{label}</p>
        {answer && <p className="text-xs text-muted-foreground">{answer}</p>}
      </div>
      <Badge status={kind === "required" && !resolved ? "warning" : "neutral"}>{kind}</Badge>
    </li>
  );
}
