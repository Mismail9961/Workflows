import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type SectionFrameProps = {
  id: string;
  title: ReactNode;
  intro?: string;
  /** Dark band: inverts the theme colors for this section. */
  inverse?: boolean;
  className?: string;
  children: ReactNode;
};

export function SectionFrame({ id, title, intro, inverse, className, children }: SectionFrameProps) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn("scroll-mt-20", inverse && "bg-foreground text-background", className)}>
      <div className="mx-auto max-w-page px-4 py-24 md:px-8 md:py-32">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 id={`${id}-title`} className="max-w-2xl text-4xl font-semibold leading-[1.04] tracking-[-0.035em] md:text-6xl">{title}</h2>
          {intro && <p className={cn("max-w-sm text-lg", inverse ? "text-background/70" : "text-muted-foreground")}>{intro}</p>}
        </div>
        <div className="mt-14">{children}</div>
      </div>
    </section>
  );
}
