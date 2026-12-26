import type { ReactNode } from "react";
import { Eyebrow } from "@/components/ui/eyebrow";
import { SlashHeading } from "@/components/ui/slash-heading";

/** Dark opening band of the smaller public pages, so the header always sits on a dark surface. */
export function PageIntro({ eyebrow, title, children }: { eyebrow: string; title: string; children: ReactNode }) {
  return (
    <section className="dark relative overflow-hidden border-b bg-background text-foreground">
      <div aria-hidden className="dot-grid absolute inset-0 opacity-50" />
      <div className="relative mx-auto max-w-wide animate-rise space-y-6 px-6 py-20 md:px-10 md:py-28">
        <Eyebrow>{eyebrow}</Eyebrow>
        <SlashHeading as="h1" className="max-w-4xl">{title}</SlashHeading>
        <div className="max-w-2xl text-lg leading-relaxed text-muted-foreground">{children}</div>
      </div>
    </section>
  );
}
