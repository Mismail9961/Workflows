import { LOGS } from "./sample-data";

export function LogViewer() {
  return (
    <div className="space-y-2">
      <p className="text-sm text-muted-foreground">Secrets are hidden before logs are saved.</p>
      <pre aria-label="Run log" tabIndex={0} className="overflow-x-auto rounded-lg border bg-surface p-4 font-mono text-xs leading-6">{LOGS.join("\n")}</pre>
    </div>
  );
}
