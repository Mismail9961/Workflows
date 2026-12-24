import Link from "next/link";
import type { ReactNode } from "react";
import { AuthShowcase } from "@/components/auth/auth-showcase";
import { Brand } from "@/components/layout/brand";
import { ThemeToggle } from "@/components/layout/theme-toggle";

// Split screen from 1024px: dark brand panel on the left, form on the right. Phones get the form only.
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh">
      <aside className="dark dot-grid relative hidden w-[46%] flex-col justify-between overflow-hidden border-r bg-background p-12 text-foreground lg:flex">
        <div aria-hidden className="absolute -left-24 top-1/3 h-96 w-[520px] rounded-full bg-accent/20 blur-[110px]" />
        <Link href="/" className="relative self-start rounded-sm"><Brand /></Link>
        <div className="relative"><AuthShowcase /></div>
        <p className="relative font-mono text-xs uppercase tracking-wider text-muted-foreground">Early preview</p>
      </aside>
      <div className="flex flex-1 flex-col">
        <header className="flex h-topbar items-center justify-between px-4 md:px-8">
          <Link href="/" className="rounded-sm lg:invisible"><Brand /></Link>
          <ThemeToggle />
        </header>
        <main className="flex flex-1 items-center justify-center px-4 py-10">
          <div className="w-full max-w-sm animate-rise space-y-7">{children}</div>
        </main>
      </div>
    </div>
  );
}
