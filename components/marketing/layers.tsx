"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

const LAYERS = [
  { title: "Triggers", text: "What starts a run.", steps: ["Webhook", "Schedule", "Manual"] },
  { title: "Logic", text: "Decide, wait and reshape data.", steps: ["If / else", "Switch", "Delay", "Transform"] },
  { title: "AI", text: "Summarise, sort and write, checked before use.", steps: ["AI call"] },
  { title: "Actions", text: "Do the work in your apps.", steps: ["Gmail", "Slack", "Sheets", "HTTP"] },
  { title: "Control", text: "People and limits stay in charge.", steps: ["Approval", "Budgets", "Versions"] },
];

// Isometric stack of planes. Hovering a column below lifts its plane; the drawing is decoration only.
export function Layers() {
  const [active, setActive] = useState(0);
  return (
    <section aria-labelledby="layers-title" className="border-b">
      <h2 id="layers-title" className="sr-only">Every kind of step</h2>
      <div aria-hidden className="dot-grid relative hidden h-[560px] overflow-hidden md:block">
        {LAYERS.map((l, i) => (
          <div key={l.title}>
            <span
              className={cn("absolute right-[calc(50%+230px)] flex items-center gap-3 font-mono text-xs uppercase tracking-wider transition-colors duration-slow", i === active ? "text-accent" : "text-muted-foreground")}
              style={{ top: 128 + i * 72 }}
            >
              L.0{i + 1} {l.title}
              <span className="w-16 border-t border-dotted border-current" />
            </span>
            <div
              className={cn(
                "absolute left-1/2 size-[300px] border bg-background transition-[transform,border-color,box-shadow] duration-slow",
                i === active ? "border-dashed border-accent shadow-lg" : "border-border-strong/50",
              )}
              style={{
                top: 0 + i * 72,
                zIndex: LAYERS.length - i,
                transform: `translateX(-50%) translateY(${i === active ? -14 : 0}px) rotateX(60deg) rotateZ(-45deg)`,
              }}
            >
              <div className={cn("absolute inset-8 border border-dashed", i === active ? "border-accent/50" : "border-border")} />
              <div className={cn("absolute left-12 top-12 h-3 w-24", i === active ? "bg-accent/40" : "bg-muted")} />
            </div>
          </div>
        ))}
      </div>
      <ul className="grid border-t sm:grid-cols-2 lg:grid-cols-5">
        {LAYERS.map((l, i) => (
          <li
            key={l.title}
            onMouseEnter={() => setActive(i)}
            className={cn(
              "flex flex-col gap-3 border-b border-t-2 p-6 transition-colors duration-base lg:border-b-0 [&:not(:last-child)]:lg:border-r",
              i === active ? "border-t-accent bg-accent/[0.04]" : "border-t-transparent",
            )}
          >
            <span className={cn("font-mono text-xs", i === active ? "text-accent" : "text-muted-foreground")}>L.0{i + 1}</span>
            <h3 className="text-xl font-medium tracking-tight">{l.title}</h3>
            <p className="text-sm leading-relaxed text-muted-foreground">{l.text}</p>
            <span className="mt-auto flex flex-wrap gap-1.5 pt-4">
              {l.steps.map((s) => <span key={s} className="border px-2 py-1 font-mono text-[11px] uppercase">{s}</span>)}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
