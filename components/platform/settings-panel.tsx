import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { ModeLabel } from "./mode-label";

type SettingsPanelProps = { title: string; mode: "mock" | "live"; children: ReactNode; onTest?: () => void; testing?: boolean };

/** Side panel body for one step: its settings and a test button. Test actions are labelled MOCK or LIVE. */
export function SettingsPanel({ title, mode, children, onTest, testing }: SettingsPanelProps) {
  return (
    <section aria-label={`${title} settings`} className="flex h-full flex-col">
      <header className="space-y-2 border-b p-4 pr-14">
        <h2 className="text-lg font-medium">{title}</h2>
        <ModeLabel mode={mode} />
      </header>
      <div className="flex-1 space-y-4 overflow-y-auto p-4">{children}</div>
      <footer className="border-t p-4">
        <Button variant="outline" className="w-full" onClick={onTest} loading={testing}>
          {mode === "live" ? "Run live test" : "Run mock test"}
        </Button>
      </footer>
    </section>
  );
}
