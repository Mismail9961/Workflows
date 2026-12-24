import { Minus, Plus } from "lucide-react";
import { ArrowButton } from "@/components/ui/arrow-button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { SlashHeading } from "@/components/ui/slash-heading";

const FAQ = [
  ["Do I need to know how to code?", "No. You describe the task in plain language and review each step before it runs."],
  ["Will it do anything without my approval?", "Nothing runs until you publish. Real actions are marked LIVE, and you can ask for a person to approve sensitive steps."],
  ["Where are my passwords and keys kept?", "They are encrypted and never shown in your automations, logs or AI prompts."],
  ["What if something fails?", "You get an alert, a clear timeline of what happened, and a suggested fix you can accept or ignore."],
  ["Can I stop it spending too much?", "Yes. Set monthly budgets for the workspace and for each automation. We pause and notify you at the limit."],
];

export function Faq() {
  return (
    <section id="faq" aria-labelledby="faq-title" className="grid scroll-mt-20 border-b lg:grid-cols-[1fr_1.6fr]">
      <div className="space-y-6 border-b p-6 pt-20 md:p-10 md:pt-24 lg:border-b-0 lg:border-r">
        <Eyebrow>FAQ</Eyebrow>
        <SlashHeading id="faq-title" className="md:text-5xl">Questions We Hear First</SlashHeading>
        <p className="max-w-sm leading-relaxed text-muted-foreground">Approvals, keys, failures and spending.</p>
        <ArrowButton href="/signup" variant="outline">Try it yourself</ArrowButton>
      </div>
      <div>
        {FAQ.map(([q, a], i) => (
          <details key={q} open={i === 0} className="group border-b border-l-2 border-l-transparent last:border-b-0 open:border-l-accent">
            <summary className="flex min-h-touch cursor-pointer list-none items-center gap-6 px-6 py-6 md:px-10 [&::-webkit-details-marker]:hidden">
              <span className="w-10 shrink-0 font-mono text-xs text-muted-foreground">Q.0{i + 1}</span>
              <span className="flex-1 text-lg tracking-tight transition-colors group-open:text-accent md:text-xl">{q}</span>
              <span aria-hidden className="grid size-7 shrink-0 place-items-center border transition-colors group-open:border-accent group-open:bg-accent group-open:text-accent-foreground">
                <Plus className="size-4 group-open:hidden" />
                <Minus className="hidden size-4 group-open:block" />
              </span>
            </summary>
            <p className="max-w-2xl px-6 pb-7 pl-[5.5rem] leading-relaxed text-muted-foreground group-open:animate-rise md:pl-[6.5rem]">{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
