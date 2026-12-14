import type { ReactNode } from "react";

export function SectionFrame({ id, title, intro, children }: { id: string; title: string; intro?: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-20 border-t py-16 md:py-24">
      <div className="mx-auto max-w-page px-4 md:px-8">
        <h2 id={`${id}-title`} className="text-3xl font-semibold">{title}</h2>
        {intro && <p className="mt-3 max-w-xl text-muted-foreground">{intro}</p>}
        <div className="mt-10">{children}</div>
      </div>
    </section>
  );
}
