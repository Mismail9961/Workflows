import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Small uppercase label with an accent square, above section and page titles. */
export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn("flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-muted-foreground", className)}>
      <span aria-hidden className="size-2 shrink-0 bg-accent" />
      {children}
    </p>
  );
}
