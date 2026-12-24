import type { ReactNode } from "react";
import { Eyebrow } from "@/components/ui/eyebrow";
import { SlashHeading } from "@/components/ui/slash-heading";
import { cn } from "@/lib/utils";

type SectionFrameProps = {
  id: string;
  eyebrow: string;
  title: ReactNode;
  intro?: string;
  /** Children sit edge to edge under a rule, for bordered grids. */
  flush?: boolean;
  children: ReactNode;
};

/** A section inside the ruled page column: label and heading on the left, intro on the right. */
export function SectionFrame({ id, eyebrow, title, intro, flush, children }: SectionFrameProps) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-20 border-b">
      <div className="grid gap-8 px-6 pb-14 pt-20 md:grid-cols-[1.4fr_1fr] md:items-end md:px-10 md:pt-28">
        <div className="space-y-5">
          <Eyebrow>{eyebrow}</Eyebrow>
          <SlashHeading id={`${id}-title`}>{title}</SlashHeading>
        </div>
        {intro && <p className="max-w-md text-lg leading-relaxed text-muted-foreground">{intro}</p>}
      </div>
      <div className={cn(flush ? "border-t" : "px-6 pb-20 md:px-10 md:pb-28")}>{children}</div>
    </section>
  );
}
