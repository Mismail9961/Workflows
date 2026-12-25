import { money } from "@/lib/format";
import { cn } from "@/lib/utils";

/** Amounts in millionths of a dollar. */
type BudgetMeterProps = { label: string; used: number; limit: number; warnPercent?: number };

/** Turns warning near the limit and danger at it. The numbers are always shown. */
export function BudgetMeter({ label, used, limit, warnPercent = 80 }: BudgetMeterProps) {
  const pct = limit > 0 ? Math.min(100, (used / limit) * 100) : 100;
  const tone = pct >= 100 ? "bg-danger" : pct >= warnPercent ? "bg-warning" : "bg-primary";
  const text = `${money(used)} of ${money(limit)}`;
  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="min-w-0 truncate font-medium">{label}</span>
        <span className="shrink-0 text-muted-foreground">{text}</span>
      </div>
      <div role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct)} aria-valuetext={text} className="h-2 overflow-hidden rounded-full bg-muted">
        <div className={cn("h-full rounded-full transition-all duration-slow", tone)} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
