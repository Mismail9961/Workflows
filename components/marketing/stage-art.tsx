import { cn } from "@/lib/utils";

/** Small drawings for each stage, made of plain boxes so they follow the theme. */
export function StageArt({ kind }: { kind: "chat" | "checklist" | "flow" }) {
  return (
    <div aria-hidden className="dot-grid relative grid h-48 place-items-center overflow-hidden border border-dashed bg-surface">
      {kind === "chat" && (
        <div className="flex w-56 flex-col gap-2 text-xs">
          <span className="self-start border bg-background px-3 py-2">What should we automate?</span>
          <span className="self-end bg-foreground px-3 py-2 text-background">Email my team a sales summary</span>
          <span className="flex gap-1 self-start border bg-background px-3 py-2.5">
            {[0, 1, 2].map((d) => <span key={d} className="size-1.5 animate-pulse bg-muted-foreground" style={{ animationDelay: `${d * 160}ms` }} />)}
          </span>
        </div>
      )}
      {kind === "checklist" && (
        <ul className="w-56 space-y-2 text-xs">
          {[["When it runs", true], ["Where the data is", true], ["Who gets the email", false]].map(([label, done]) => (
            <li key={String(label)} className="flex items-center gap-2 border bg-background px-3 py-2">
              <span className={cn("grid size-3.5 place-items-center border text-[9px]", done ? "border-accent bg-accent text-accent-foreground" : "border-border-strong")}>{done ? "✓" : ""}</span>
              {label}
            </li>
          ))}
        </ul>
      )}
      {kind === "flow" && (
        <div className="flex items-center text-[11px]">
          {["Schedule", "AI", "Gmail"].map((n, i) => (
            <div key={n} className="flex items-center">
              {i > 0 && (
                <svg viewBox="0 0 28 8" className="h-2 w-7 text-border-strong"><path d="M0 4H28" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 5" className="animate-flow" /></svg>
              )}
              <span className={cn("border bg-background px-2.5 py-3 font-mono uppercase", i === 1 && "border-accent text-accent")}>{n}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
