"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { ArrowButton } from "@/components/ui/arrow-button";
import { cn } from "@/lib/utils";
import { SectionFrame } from "./section-frame";

const POINTS = [
  { title: "Test before it is live", text: "Try each step with sample data, then with real accounts. Every test says which one it is." },
  { title: "Safe versions", text: "Published versions never change. Edits start a new draft, and you can roll back." },
  { title: "Budgets you control", text: "Set monthly limits. We pause and tell you before anything runs up a bill." },
  { title: "Secrets stay secret", text: "Keys are encrypted and never appear in your automations, logs or AI prompts." },
];

// Example output of a mock test run. Plain text, so it can be copied.
const LOG = [
  ["// mock test: nothing real is sent", "comment"],
  ["test  Daily sales summary  --mode MOCK", "cmd"],
  ["  ✓ schedule   every weekday at 8:00", "ok"],
  ["  ✓ http       GET orders → 200", "ok"],
  ["  ✓ ai call    summary in 5 lines", "ok"],
  ["  • gmail      would email the team", "wait"],
  ["  key          [redacted]", "muted"],
  ["result  passed · ready to publish", "cmd"],
] as const;

const tone = { comment: "text-muted-foreground", cmd: "text-foreground", ok: "text-success", wait: "text-warning", muted: "text-muted-foreground" };

export function SafetyTabs() {
  const [active, setActive] = useState(0);
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(LOG.map(([l]) => l).join("\n"));
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <SectionFrame id="features" eyebrow="Built in" title="Fast to Build. You Stay in Charge." intro="AI drafts the steps. You check them, test them and decide when they go live." flush>
      <div className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <div className="dot-grid border-b p-6 md:p-10 lg:border-b-0 lg:border-r">
          <div className="dark overflow-hidden border bg-background text-foreground shadow-lg">
            <div className="flex items-center justify-between border-b px-4 py-2.5">
              <span className="font-mono text-xs uppercase tracking-wider text-muted-foreground">test-run.log</span>
              <button type="button" onClick={copy} className="inline-flex min-h-9 items-center gap-1.5 border px-2.5 font-mono text-xs uppercase transition-colors hover:border-foreground">
                {copied ? <Check className="size-3.5" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
            <pre tabIndex={0} aria-label="Example" className="overflow-x-auto p-5 font-mono text-[13px] leading-7">
              {LOG.map(([line, kind], i) => (
                <div key={line} className="flex gap-5">
                  <span aria-hidden className="w-4 select-none text-right text-muted-foreground/60">{i + 1}</span>
                  <span className={tone[kind]}>{line}</span>
                </div>
              ))}
              <span aria-hidden className="ml-9 inline-block h-4 w-2 animate-pulse bg-accent align-middle" />
            </pre>
          </div>
        </div>
        <div className="flex flex-col justify-center gap-10 p-6 md:p-10">
          <ul className="border-l">
            {POINTS.map((p, i) => {
              const on = i === active;
              return (
                <li key={p.title} className={cn("-ml-px border-l-2 py-1 pl-5", on ? "border-accent" : "border-transparent")}>
                  <button
                    type="button"
                    aria-expanded={on}
                    onClick={() => setActive(i)}
                    onMouseEnter={() => setActive(i)}
                    className={cn("min-h-touch text-left text-xl tracking-tight transition-colors duration-base md:text-2xl", on ? "text-accent" : "text-muted-foreground hover:text-foreground")}
                  >
                    {p.title}
                  </button>
                  {on && <p className="max-w-md animate-rise pb-3 leading-relaxed text-muted-foreground">{p.text}</p>}
                </li>
              );
            })}
          </ul>
          <ArrowButton href="/signup" className="self-start">Try it free</ArrowButton>
        </div>
      </div>
    </SectionFrame>
  );
}
