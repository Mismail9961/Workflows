import { ArrowButton } from "@/components/ui/arrow-button";
import { SectionFrame } from "./section-frame";
import { StageArt } from "./stage-art";

const STAGES = [
  {
    label: "Describe", tags: ["Plain words", "One topic at a time"], art: "chat" as const,
    title: "Say what you want done",
    text: "Describe the task in your own words. No forms, no code and no flowcharts to draw.",
  },
  {
    label: "Answer", tags: ["Checklist", "Nothing guessed"], art: "checklist" as const,
    title: "Answer a few questions",
    text: "We ask for anything that is missing before building, and show a plan you can correct.",
  },
  {
    label: "Publish", tags: ["Tested", "Versioned"], art: "flow" as const,
    title: "Check, test and switch it on",
    text: "See every step, test it with sample data, then publish a version that never changes.",
  },
];

export function Stages() {
  return (
    <SectionFrame id="how" eyebrow="How it works" title="From a Sentence to a Working Automation" intro="Three steps. You stay in charge of every one, and nothing runs until you publish it." flush>
      <ol className="grid md:grid-cols-3">
        {STAGES.map((s, i) => (
          <li key={s.label} className="flex flex-col gap-8 border-b p-6 md:border-b-0 md:p-8 [&:not(:last-child)]:md:border-r">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="font-mono text-xs uppercase tracking-wider">0{i + 1} · {s.label}</span>
              <span className="flex flex-wrap gap-1.5">
                {s.tags.map((t, j) => (
                  <span key={t} className="flex items-center gap-1.5 bg-muted px-2 py-1 font-mono text-[11px] uppercase text-muted-foreground">
                    <span aria-hidden className={j === 0 ? "size-1.5 bg-accent" : "size-1.5 bg-success"} />{t}
                  </span>
                ))}
              </span>
            </div>
            <StageArt kind={s.art} />
            <div className="space-y-3">
              <h3 className="text-2xl font-medium tracking-tight md:text-3xl">{s.title}</h3>
              <p className="leading-relaxed text-muted-foreground">{s.text}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap gap-3 border-t p-6 md:px-8">
        <ArrowButton href="/signup">Describe your first task</ArrowButton>
        <ArrowButton href="/templates" variant="outline">Start from a template</ArrowButton>
      </div>
    </SectionFrame>
  );
}
