import { cn } from "@/lib/utils";

const STEPS = [
  { kind: "Trigger", label: "Every day at 8:00", state: "Done" },
  { kind: "HTTP", label: "Fetch yesterday’s orders", state: "Done" },
  { kind: "AI call", label: "Summarise in 5 lines", state: "Running" },
  { kind: "Gmail", label: "Email the team", state: "Waiting" },
] as const;

/** Product preview for the hero. The `dark` class pins it to the dark theme tokens, so it reads as a screen in both themes. */
export function FlowPreview() {
  return (
    <div className="dark mx-auto mt-16 w-full max-w-5xl animate-rise rounded-2xl bg-background p-3 text-foreground shadow-lg [animation-delay:360ms]">
      <div className="overflow-hidden rounded-xl border bg-surface text-left">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b px-5 py-3.5 text-sm text-muted-foreground">
          <span className="flex items-center gap-2">
            <span className="font-medium text-foreground">Daily sales summary</span>
            <span className="rounded-md border border-border-strong px-1.5 font-mono text-xs">v3</span>
          </span>
          <span className="flex items-center gap-2">
            <span aria-hidden className="size-2 animate-pulse rounded-full bg-running" />
            Running · step 3 of 4
          </span>
        </div>
        <ol aria-label="Example automation" className="flex flex-col items-stretch gap-3 p-6 md:flex-row md:items-center md:gap-0 md:p-12">
          {STEPS.map((s, i) => (
            <li key={s.kind} className="flex flex-col md:flex-1 md:flex-row md:items-center">
              <div
                className={cn(
                  "flex-1 rounded-lg border p-4",
                  s.state === "Running" ? "border-running bg-running/10" : s.state === "Waiting" ? "border-dashed border-border-strong" : "bg-background",
                )}
              >
                <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">{s.kind}</p>
                <p className="mt-1.5 font-medium text-foreground">{s.label}</p>
                <p className={cn("mt-2.5 flex items-center gap-1.5 text-xs", s.state === "Done" ? "text-success" : s.state === "Running" ? "text-running" : "text-muted-foreground")}>
                  {s.state !== "Waiting" && <span aria-hidden className={cn("size-1.5 rounded-full", s.state === "Done" ? "bg-success" : "animate-pulse bg-running")} />}
                  {s.state}
                </p>
              </div>
              {i < STEPS.length - 1 && (
                <svg aria-hidden viewBox="0 0 40 12" className="hidden h-3 w-10 shrink-0 text-border-strong md:block">
                  <path d="M0 6H40" stroke="currentColor" strokeWidth="2" strokeDasharray="4 8" className={i < 2 ? "animate-flow" : undefined} />
                </svg>
              )}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
