import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Brand } from "./brand";

type SystemPageProps = { icon: LucideIcon; code?: string; title: string; description: string; actions: ReactNode };

/** Full-page message for 404, 500, no permission and maintenance. */
export function SystemPage({ icon: Icon, code, title, description, actions }: SystemPageProps) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex h-topbar items-center px-4 md:px-8"><Link href="/" className="rounded-sm"><Brand /></Link></header>
      <main className="dot-grid flex flex-1 items-center justify-center px-4 py-16">
        <div className="flex w-full max-w-xl animate-rise flex-col items-center rounded-2xl border bg-background px-6 py-14 text-center sm:px-10">
          {code ? (
            <p className="font-mono text-7xl font-medium leading-none tracking-tighter text-accent md:text-8xl">{code}</p>
          ) : (
            <span className="grid size-14 place-items-center rounded-xl border bg-surface"><Icon className="size-6" aria-hidden /></span>
          )}
          <h1 className="mt-6 text-3xl font-semibold tracking-[-0.03em]">{title}</h1>
          <p className="mt-3 max-w-md leading-relaxed text-muted-foreground">{description}</p>
          <div className="mt-8 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">{actions}</div>
        </div>
      </main>
    </div>
  );
}

export const HomeButton = ({ label = "Go to dashboard", href = "/dashboard" }: { label?: string; href?: string }) => (
  <Button asChild><Link href={href}>{label}</Link></Button>
);
