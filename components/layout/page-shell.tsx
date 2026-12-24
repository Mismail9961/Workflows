import type { ReactNode } from "react";

type PageShellProps = { title: string; description?: string; action?: ReactNode; children: ReactNode };

export function PageShell({ title, description, action, children }: PageShellProps) {
  return (
    <div className="mx-auto w-full max-w-page space-y-10 px-4 py-8 md:px-8 md:py-12">
      <div className="flex animate-rise flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-3xl font-semibold tracking-[-0.035em] md:text-4xl">{title}</h1>
          {description && <p className="text-muted-foreground">{description}</p>}
        </div>
        {action}
      </div>
      <div className="animate-rise [animation-delay:80ms]">{children}</div>
    </div>
  );
}
