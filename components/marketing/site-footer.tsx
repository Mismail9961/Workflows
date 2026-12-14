import Link from "next/link";
import { Brand } from "@/components/layout/brand";

export function SiteFooter() {
  return (
    <footer className="border-t py-12">
      <div className="mx-auto flex max-w-page flex-col gap-6 px-4 text-sm text-muted-foreground md:flex-row md:items-center md:justify-between md:px-8">
        <Brand />
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6">
          <Link href="/login" className="inline-flex min-h-touch items-center hover:text-foreground">Log in</Link>
          <Link href="/signup" className="inline-flex min-h-touch items-center hover:text-foreground">Sign up</Link>
          <Link href="/templates" className="inline-flex min-h-touch items-center hover:text-foreground">Templates</Link>
        </nav>
        <p>Early preview.</p>
      </div>
    </footer>
  );
}
