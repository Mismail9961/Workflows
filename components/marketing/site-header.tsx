import Link from "next/link";
import { Brand } from "@/components/layout/brand";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Button } from "@/components/ui/button";

const LINKS = [["How it works", "#how"], ["Features", "#features"], ["Pricing", "#pricing"], ["FAQ", "#faq"]];

// Sits over the dark hero, so it uses the dark tokens in both themes.
export function SiteHeader() {
  return (
    <header className="dark sticky top-0 z-topbar border-b bg-background/80 text-foreground backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-wide items-center justify-between gap-4 px-4 md:px-8">
        <Link href="/" className="rounded-sm"><Brand /></Link>
        <nav aria-label="Site" className="hidden items-center border bg-surface/60 p-1 text-sm text-muted-foreground md:flex">
          {LINKS.map(([label, href]) => (
            <a key={href} href={href} className="rounded-sm px-4 py-1.5 transition-colors duration-fast hover:bg-muted hover:text-foreground">{label}</a>
          ))}
        </nav>
        <div className="flex items-center gap-1">
          <ThemeToggle />
          <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex"><Link href="/login">Log in</Link></Button>
          <Button asChild variant="accent" size="sm"><Link href="/signup">Get started</Link></Button>
        </div>
      </div>
    </header>
  );
}
