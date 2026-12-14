import Link from "next/link";
import type { ReactNode } from "react";
import { Brand } from "@/components/layout/brand";
import { ThemeToggle } from "@/components/layout/theme-toggle";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-surface">
      <header className="flex h-topbar items-center justify-between px-4 md:px-8">
        <Link href="/" className="rounded-sm"><Brand /></Link>
        <ThemeToggle />
      </header>
      <main className="flex flex-1 items-center justify-center px-4 py-8">
        <div className="w-full max-w-sm space-y-6 rounded-xl border bg-background p-6 shadow-sm sm:p-8">{children}</div>
      </main>
    </div>
  );
}
