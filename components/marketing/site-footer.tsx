import { ArrowUp, ChevronRight } from "lucide-react";
import Link from "next/link";
import { APP_NAME, Brand } from "@/components/layout/brand";
import { FOOTER_COLUMNS, FOOTER_TEMPLATES } from "./site-links";
import { Wordmark } from "./wordmark";

// Dark in both themes. One ruled block: the name and ready-made starting points, then links, then a closing bar.
export function SiteFooter() {
  return (
    <footer className="dark border-t bg-background text-foreground">
      <div className="mx-auto max-w-wide border-x">
        <div className="grid border-b lg:grid-cols-[1.55fr_1fr]">
          <div className="dot-grid relative flex items-center overflow-hidden border-b px-6 py-12 md:p-14 lg:border-b-0 lg:border-r">
            <div aria-hidden className="absolute -bottom-40 left-1/2 h-72 w-[640px] -translate-x-1/2 rounded-full bg-accent/20 blur-[100px]" />
            <Wordmark className="relative w-full" />
          </div>
          <nav aria-label="Templates" className="flex flex-col">
            <p className="px-6 pb-6 pt-10 text-2xl font-medium tracking-tight md:px-8">Start from a template</p>
            <ul className="flex flex-1 flex-col">
              {FOOTER_TEMPLATES.map((t) => (
                <li key={t.href} className="flex flex-1 border-t">
                  <Link href={t.href} className="group flex flex-1 items-center justify-between gap-4 px-6 py-5 transition-colors hover:bg-surface md:px-8">
                    <span>
                      <span className="block font-medium">{t.title}</span>
                      <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">{t.text}</span>
                    </span>
                    <ChevronRight aria-hidden className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-accent" />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="grid grid-cols-2 border-b md:grid-cols-3">
          {FOOTER_COLUMNS.map((c) => (
            <nav key={c.title} aria-label={c.title} className="border-border px-6 py-8 max-md:first:border-r max-md:last:col-span-2 max-md:last:border-t md:px-8 md:py-10 md:[&:not(:last-child)]:border-r">
              <p className="mb-3 text-sm font-medium">{c.title}</p>
              <ul>
                {c.links.map(([label, href]) => (
                  <li key={href}><Link href={href} className="inline-flex min-h-touch items-center text-muted-foreground transition-colors hover:text-foreground md:min-h-9">{label}</Link></li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 px-6 py-5 text-sm text-muted-foreground md:px-8">
          <Link href="/" aria-label={`${APP_NAME} home`} className="rounded-sm text-foreground"><Brand /></Link>
          <p className="order-last w-full sm:order-none sm:w-auto">© {new Date().getFullYear()} {APP_NAME}. Free while in preview.</p>
          <a href="#top" className="inline-flex min-h-touch items-center gap-2 transition-colors hover:text-foreground">Back to top <ArrowUp className="size-4" aria-hidden /></a>
        </div>
      </div>
    </footer>
  );
}
