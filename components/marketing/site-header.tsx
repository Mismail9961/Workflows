import Link from "next/link";
import { Brand } from "@/components/layout/brand";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Button } from "@/components/ui/button";

const LINKS = [["How it works", "#how"], ["Features", "#features"], ["Pricing", "#pricing"], ["FAQ", "#faq"]];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-topbar border-b bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-wide items-center justify-between gap-4 px-4 md:px-8">
        <Link href="/" className="rounded-sm"><Brand /></Link>
        <nav aria-label="Site" className="hidden gap-8 text-sm text-muted-foreground md:flex">
          {LINKS.map(([label, href]) => <a key={href} href={href} className="rounded-sm transition-colors duration-fast hover:text-foreground">{label}</a>)}
        </nav>
        <div className="flex items-center gap-1">
          <ThemeToggle />
          <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex"><Link href="/login">Log in</Link></Button>
          <Button asChild size="sm"><Link href="/signup">Get started</Link></Button>
        </div>
      </div>
    </header>
  );
}
