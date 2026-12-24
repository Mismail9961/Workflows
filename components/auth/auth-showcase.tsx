import { cn } from "@/lib/utils";

const STEPS = [
  { kind: "Webhook", label: "New form answer", state: "Done" },
  { kind: "Sheets", label: "Add a row", state: "Running" },
] as const;

/** Dark brand panel beside the sign-in forms. Pinned to the dark theme tokens. */
export function AuthShowcase() {
  return (
    <div className="flex flex-col gap-10">
      <p className="max-w-md text-5xl font-semibold leading-none tracking-[-0.04em] xl:text-6xl">
        Automations you can <span className="accent">see and control.</span>
      </p>
      <ol aria-label="Example automation" className="flex max-w-sm flex-col">
        {STEPS.map((s, i) => (
          <li key={s.kind} className="flex flex-col">
            {i > 0 && (
              <svg aria-hidden viewBox="0 0 12 28" className="ml-6 h-7 w-3 text-border-strong">
                <path d="M6 0V28" stroke="currentColor" strokeWidth="2" strokeDasharray="4 8" className="animate-flow" />
              </svg>
            )}
            <div
              className={cn("flex animate-rise items-center justify-between rounded-lg border p-4", s.state === "Running" ? "border-running bg-running/10" : "bg-surface")}
              style={{ animationDelay: `${200 + i * 160}ms` }}
            >
              <span>
                <span className="block font-mono text-[11px] uppercase tracking-wider text-muted-foreground">{s.kind}</span>
                <span className="mt-1 block">{s.label}</span>
              </span>
              <span className={cn("flex items-center gap-1.5 text-xs", s.state === "Done" ? "text-success" : "text-running")}>
                {s.state === "Running" && <span aria-hidden className="size-1.5 animate-pulse rounded-full bg-running" />}
                {s.state}
              </span>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
