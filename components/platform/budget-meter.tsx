import { cn } from "@/lib/utils";

type BudgetMeterProps = { label: string; used: number; limit: number; currency?: string };

/** Turns warning at 80% and danger at 100%. The numbers are always shown. */
export function BudgetMeter({ label, used, limit, currency = "$" }: BudgetMeterProps) {
  const pct = Math.min(100, Math.round((used / limit) * 100));
  const tone = pct >= 100 ? "bg-danger" : pct >= 80 ? "bg-warning" : "bg-primary";
  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between text-sm">
        <span className="font-medium">{label}</span>
        <span className="text-muted-foreground">{currency}{used} of {currency}{limit}</span>
      </div>
      <div role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={limit} aria-valuenow={used} className="h-2 overflow-hidden rounded-full bg-muted">
        <div className={cn("h-full rounded-full transition-all duration-slow", tone)} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
