import { ArrowButton } from "@/components/ui/arrow-button";
import { SectionFrame } from "./section-frame";

const TEMPLATES = [
  { title: "Scheduled report", text: "Fetch data every morning, summarise it and email the report.", apps: ["Schedule", "AI", "Gmail"] },
  { title: "Sort new emails", text: "Classify an incoming email, log it in a sheet and tell Slack.", apps: ["AI", "Sheets", "Slack"] },
  { title: "Approved support replies", text: "Draft a reply with AI and send it once you approve.", apps: ["AI", "Approval", "Gmail"] },
];

export function TemplatesPreview() {
  return (
    <SectionFrame id="templates" eyebrow="Templates" title="Start From a Template" intro="Copy one into your workspace and change anything." flush>
      <ul className="grid md:grid-cols-3">
        {TEMPLATES.map(({ title, text, apps }, i) => (
          <li key={title} className="group flex flex-col gap-14 border-b p-6 transition-colors duration-base hover:bg-surface md:border-b-0 md:p-8 [&:not(:last-child)]:md:border-r">
            <span className="flex items-center justify-between font-mono text-xs uppercase tracking-wider text-muted-foreground">
              <span>T.0{i + 1}</span>
              <span>{apps.join(" → ")}</span>
            </span>
            <span className="space-y-2">
              <span className="block text-2xl font-medium tracking-tight">{title}</span>
              <span className="block leading-relaxed text-muted-foreground">{text}</span>
            </span>
          </li>
        ))}
      </ul>
      <div className="border-t p-6 md:px-8">
        <ArrowButton href="/templates" variant="outline">Browse all templates</ArrowButton>
      </div>
    </SectionFrame>
  );
}
