import { ChevronDown } from "lucide-react";
import { SectionFrame } from "./section-frame";

const FAQ = [
  ["Do I need to know how to code?", "No. You describe the task in plain language and review each step before it runs."],
  ["Will it do anything without my approval?", "Nothing runs until you publish. Real actions are marked LIVE, and you can ask for a person to approve sensitive steps."],
  ["Where are my passwords and keys kept?", "They are encrypted and never shown in your automations, logs or AI prompts."],
  ["What if something fails?", "You get an alert, a clear timeline of what happened, and a suggested fix you can accept or ignore."],
  ["Can I stop it spending too much?", "Yes. Set monthly budgets for the workspace and for each automation. We pause and notify you at the limit."],
];

export function Faq() {
  return (
    <SectionFrame id="faq" title="Questions">
      <div className="max-w-3xl divide-y rounded-lg border">
        {FAQ.map(([q, a]) => (
          <details key={q} className="group px-4">
            <summary className="flex min-h-touch cursor-pointer list-none items-center justify-between gap-4 rounded-sm py-3 font-medium">
              {q}
              <ChevronDown className="size-4 shrink-0 transition-transform duration-base group-open:rotate-180" aria-hidden />
            </summary>
            <p className="pb-4 text-muted-foreground">{a}</p>
          </details>
        ))}
      </div>
    </SectionFrame>
  );
}
