import { ModeLabel } from "@/components/platform/mode-label";
import { RunTimelineRow } from "@/components/platform/run-row";
import { MOCK_RESULTS, type Mode } from "./editor-data";

export function TestResults({ mode }: { mode: Mode }) {
  return (
    <section aria-label="Test results" className="space-y-2">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium">Results</h3>
        <ModeLabel mode={mode} />
      </div>
      <ul className="rounded-lg border px-4">
        {MOCK_RESULTS.map((r) => <RunTimelineRow key={r.name} step={{ ...r }} />)}
      </ul>
      {mode === "mock" && <p className="text-xs text-muted-foreground">Nothing was sent. Mock tests use sample data.</p>}
    </section>
  );
}
