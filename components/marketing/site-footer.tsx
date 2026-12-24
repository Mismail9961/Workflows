import Link from "next/link";
import { APP_NAME, Brand } from "@/components/layout/brand";

const COLUMNS: { title: string; links: [string, string][] }[] = [
  { title: "Product", links: [["How it works", "/#how"], ["Features", "/#features"], ["Pricing", "/#pricing"], ["FAQ", "/#faq"]] },
  { title: "Start", links: [["Sign up", "/signup"], ["Log in", "/login"], ["Templates", "/templates"]] },
];

// Dark in both themes, with the product name drawn as a large outline.
export function SiteFooter() {
  return (
    <footer className="dark overflow-hidden bg-background text-foreground">
      <p
        aria-hidden
        className="select-none whitespace-nowrap px-4 pt-16 text-center text-[19vw] font-semibold leading-none tracking-[-0.06em] text-transparent [-webkit-text-stroke:1px_rgb(var(--border-strong))] md:pt-24"
      >
        {APP_NAME}
      </p>
      <div className="mx-auto grid max-w-wide gap-10 px-6 py-16 md:grid-cols-[2fr_1fr_1fr] md:px-10">
        <div className="space-y-4">
          <Brand />
          <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">Describe the task. Get an automation you can see and control. Early preview.</p>
        </div>
        {COLUMNS.map((c) => (
          <nav key={c.title} aria-label={c.title} className="space-y-4">
            <p className="font-mono text-xs uppercase tracking-wider">{c.title}</p>
            <ul className="space-y-1">
              {c.links.map(([label, href]) => (
                <li key={href}><Link href={href} className="inline-flex min-h-touch items-center text-muted-foreground transition-colors hover:text-foreground">{label}</Link></li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
    </footer>
  );
}
