import { ArrowRight, Mail, MessageSquare, Table2 } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { SectionFrame } from "./section-frame";

const TEMPLATES = [
  { icon: Mail, title: "Daily email digest", text: "Summarise new items and email them every morning.", apps: ["Schedule", "AI", "Gmail"] },
  { icon: MessageSquare, title: "Alert to Slack", text: "Post to a channel when something happens.", apps: ["Webhook", "Slack"] },
  { icon: Table2, title: "Add form answers to a sheet", text: "Save each new submission as a row.", apps: ["Webhook", "Sheets"] },
];

export function TemplatesPreview() {
  return (
    <SectionFrame id="templates" title="Start from a template" intro="Copy one into your workspace and change anything.">
      <ul className="grid gap-4 md:grid-cols-3">
        {TEMPLATES.map(({ icon: Icon, title, text, apps }) => (
          <li key={title}>
            <Card className="flex h-full flex-col gap-4">
              <Icon className="size-5" aria-hidden />
              <div className="flex-1"><CardTitle>{title}</CardTitle><CardDescription>{text}</CardDescription></div>
              <div className="flex flex-wrap gap-1.5">{apps.map((a) => <Badge key={a}>{a}</Badge>)}</div>
            </Card>
          </li>
        ))}
      </ul>
      <Link href="/templates" className="mt-6 inline-flex min-h-touch items-center gap-1 text-sm font-medium underline-offset-4 hover:underline">
        Browse all templates <ArrowRight className="size-4" aria-hidden />
      </Link>
    </SectionFrame>
  );
}
