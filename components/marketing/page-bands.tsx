import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Content between two vertical rules, centred on the page. */
export function Column({ children }: { children: ReactNode }) {
  return <div className="mx-auto max-w-wide border-x border-t bg-background">{children}</div>;
}

/** Edge-to-edge band. `dark` pins it to the dark theme tokens in both themes. */
export function FullBand({ dark, children }: { dark?: boolean; children: ReactNode }) {
  return (
    <div className={cn("border-t bg-background", dark && "dark text-foreground")}>
      <div className="mx-auto max-w-screen-2xl">{children}</div>
    </div>
  );
}

/** Breathing room between bands: the dotted page background shows through. */
export function Gap() {
  return <div aria-hidden className="h-20 border-t first:border-t-0 md:h-32" />;
}
