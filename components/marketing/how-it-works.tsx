import { SectionFrame } from "./section-frame";

const STEPS = [
  { title: "Describe it", text: "Say what you want done, in your own words." },
  { title: "Answer a few questions", text: "We ask for anything that is missing before building." },
  { title: "Check and publish", text: "See every step, test it, then switch it on." },
];

export function HowItWorks() {
  return (
    <SectionFrame id="how" title="How it works">
      <ol className="grid gap-px overflow-hidden rounded-lg border bg-border md:grid-cols-3">
        {STEPS.map((s, i) => (
          <li key={s.title} className="bg-background p-6 md:p-8">
            <p className="text-sm text-muted-foreground">Step {i + 1}</p>
            <h3 className="mt-2 text-lg font-medium">{s.title}</h3>
            <p className="mt-1 text-muted-foreground">{s.text}</p>
          </li>
        ))}
      </ol>
    </SectionFrame>
  );
}
