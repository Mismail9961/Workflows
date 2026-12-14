import type { ReactNode } from "react";

type PageShellProps = { title: string; description?: string; action?: ReactNode; children: ReactNode };

export function PageShell({ title, description, action, children }: PageShellProps) {
  return (
    <div className="mx-auto w-full max-w-page space-y-8 px-4 py-8 md:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold">{title}</h1>
          {description && <p className="text-muted-foreground">{description}</p>}
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}
