import { ArrowRight } from "lucide-react";
import Link from "next/link";

/** Prompt at the top of the dashboard that starts the AI builder. */
export function NextAutomation() {
  return (
    <Link
      href="/create"
      className="hover-lift dark dot-grid flex flex-wrap items-center justify-between gap-5 rounded-xl border bg-background px-7 py-6 text-foreground"
    >
      <span className="space-y-1.5">
        <span className="block text-2xl font-medium tracking-tight">What should we automate next?</span>
        <span className="block text-sm text-muted-foreground">Describe it in a sentence. We will ask what is missing.</span>
      </span>
      <span className="inline-flex h-11 items-center gap-2 rounded-sm bg-accent px-5 text-sm font-medium text-accent-foreground">
        Describe a task <ArrowRight className="size-4" aria-hidden />
      </span>
    </Link>
  );
}
