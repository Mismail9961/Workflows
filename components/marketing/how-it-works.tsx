import { cn } from "@/lib/utils";
import { SectionFrame } from "./section-frame";

const STEPS = [
  { title: "Describe it", text: "Say what you want done, in your own words." },
  { title: "Answer a few questions", text: "We ask for anything that is missing before building." },
  { title: "Check and publish", text: "See every step, test it, then switch it on." },
];

export function HowItWorks() {
  return (
    <SectionFrame id="how" title={<>From a sentence to a <span className="accent">working automation</span></>} intro="Three steps. You stay in charge of every one.">
      <ol className="grid gap-5 md:grid-cols-3">
        {STEPS.map((s, i) => {
          const last = i === STEPS.length - 1;
          return (
            <li key={s.title} className={cn("hover-lift flex min-h-72 flex-col justify-between gap-10 rounded-xl border p-8", last && "border-foreground bg-foreground text-background")}>
              <span aria-hidden className={cn("font-serif text-6xl leading-none", last ? "text-background/50" : "text-subtle-foreground")}>0{i + 1}</span>
              <div>
                <h3 className="text-2xl font-semibold tracking-tight"><span className="sr-only">Step {i + 1}: </span>{s.title}</h3>
                <p className={cn("mt-2.5 leading-relaxed", last ? "text-background/70" : "text-muted-foreground")}>{s.text}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </SectionFrame>
  );
}
