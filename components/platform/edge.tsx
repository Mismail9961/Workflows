import { cn } from "@/lib/utils";

type EdgeProps = { state?: "default" | "active" | "error"; label?: string; className?: string };

/** A connection between two steps (vertical preview). The canvas will draw real edges with React Flow. */
export function Edge({ state = "default", label, className }: EdgeProps) {
  return (
    <div className={cn("flex flex-col items-center", className)} role="img" aria-label={label ? `Connection: ${label}` : "Connection"}>
      <span className={cn("h-6 w-px", state === "error" ? "bg-danger" : state === "active" ? "bg-foreground" : "bg-border-strong")} />
      {label && <span className="rounded-full border bg-background px-2 py-0.5 text-xs text-muted-foreground">{label}</span>}
      {label && <span className="h-6 w-px bg-border-strong" />}
    </div>
  );
}
