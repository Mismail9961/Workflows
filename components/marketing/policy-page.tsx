import Link from "next/link";
import type { ReactNode } from "react";
import { Column } from "./page-bands";
import { PageIntro } from "./page-intro";

export type PolicySection = { id: string; title: string; text?: ReactNode[]; list?: ReactNode[] };
type PolicyPageProps = { eyebrow: string; title: string; intro: string; updated: string; sections: PolicySection[] };

/** A long text page: contents on the left, numbered sections on the right. */
export function PolicyPage({ eyebrow, title, intro, updated, sections }: PolicyPageProps) {
  return (
    <>
      <PageIntro eyebrow={eyebrow} title={title}>
        <p>{intro}</p>
        <p className="mt-6 font-mono text-xs uppercase tracking-wider">Last updated {updated}</p>
      </PageIntro>
      <Column>
        <div className="grid border-b lg:grid-cols-[1fr_2.4fr]">
          <nav aria-label="On this page" className="border-b p-6 md:p-10 lg:border-b-0 lg:border-r">
            <ol className="lg:sticky lg:top-24">
              {sections.map((s) => (
                <li key={s.id}><a href={`#${s.id}`} className="flex min-h-touch items-center text-sm text-muted-foreground transition-colors hover:text-foreground lg:min-h-9">{s.title}</a></li>
              ))}
            </ol>
          </nav>
          <div>
            {sections.map((s) => (
              <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className="scroll-mt-16 space-y-4 border-b px-6 py-10 last:border-b-0 md:px-10">
                <h2 id={`${s.id}-title`} className="text-2xl font-medium tracking-tight">{s.title}</h2>
                {s.text?.map((t, i) => <p key={i} className="max-w-2xl leading-relaxed text-muted-foreground">{t}</p>)}
                {s.list && (
                  <ul className="max-w-2xl list-disc space-y-2 pl-5 leading-relaxed text-muted-foreground marker:text-accent">
                    {s.list.map((t, i) => <li key={i}>{t}</li>)}
                  </ul>
                )}
              </section>
            ))}
          </div>
        </div>
        <p className="px-6 py-10 text-muted-foreground md:px-10">
          Something unclear? <Link href="/contact" className="font-medium text-foreground underline underline-offset-4">Contact us</Link>.
        </p>
      </Column>
    </>
  );
}
