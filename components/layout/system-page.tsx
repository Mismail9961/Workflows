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
      <main className="flex flex-1 flex-col items-center justify-center px-4 py-16 text-center">
        <Icon className="mb-6 size-8 text-muted-foreground" aria-hidden />
        {code && <p className="font-mono text-sm text-muted-foreground">{code}</p>}
        <h1 className="mt-2 text-3xl font-semibold">{title}</h1>
        <p className="mt-3 max-w-md text-muted-foreground">{description}</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">{actions}</div>
      </main>
    </div>
  );
}

export const HomeButton = ({ label = "Go to dashboard", href = "/dashboard" }: { label?: string; href?: string }) => (
  <Button asChild><Link href={href}>{label}</Link></Button>
);
