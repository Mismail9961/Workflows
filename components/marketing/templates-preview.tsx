import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { SectionFrame } from "./section-frame";

const TEMPLATES = [
  { title: "Daily email digest", text: "Summarise new items and email them every morning.", apps: ["Schedule", "AI", "Gmail"] },
  { title: "Alert to Slack", text: "Post to a channel when something happens.", apps: ["Webhook", "Slack"] },
  { title: "Add form answers to a sheet", text: "Save each new submission as a row.", apps: ["Webhook", "Sheets"] },
];

export function TemplatesPreview() {
  return (
    <SectionFrame id="templates" title={<>Start from a <span className="accent">template</span></>} intro="Copy one into your workspace and change anything.">
      <ul className="grid gap-5 md:grid-cols-3">
        {TEMPLATES.map(({ title, text, apps }) => (
          <li key={title}>
            <Link href="/templates" className="hover-lift flex h-full flex-col gap-12 rounded-xl border bg-surface p-7">
              <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">{apps.join(" → ")}</span>
              <span>
                <span className="block text-xl font-semibold tracking-tight">{title}</span>
                <span className="mt-2 block leading-relaxed text-muted-foreground">{text}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <Link href="/templates" className="mt-8 inline-flex min-h-touch items-center gap-1.5 font-medium underline-offset-4 hover:underline">
        Browse all templates <ArrowRight className="size-4" aria-hidden />
      </Link>
    </SectionFrame>
  );
}
