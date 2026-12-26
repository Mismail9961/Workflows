import Link from "next/link";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardTitle } from "@/components/ui/card";
import type { TemplateView } from "@/lib/templates/store";
import { CopyButton } from "./copy-button";

const START = { manual: "Starts when you press Run.", schedule: "Starts at set times. You can change them.", webhook: "Starts when another app sends data to its web address. You get the address after publishing." };

export function TemplateDetail({ template: t, canCopy }: { template: TemplateView; canCopy: boolean }) {
  return (
    <div className="grid max-w-5xl gap-6 md:grid-cols-[1fr_20rem]">
      <div className="min-w-0 space-y-6">
        <Card className="space-y-4">
          <CardTitle>What it does</CardTitle>
          <ol className="space-y-3">
            {t.steps.map((s, i) => (
              <li key={s.id} className="flex gap-3 text-sm">
                <span className="grid size-6 shrink-0 place-items-center rounded-full border text-xs">{i + 1}</span>
                <span className="min-w-0 pt-0.5"><span className="block font-medium">{s.name}</span><span className="text-muted-foreground">{s.kind}</span></span>
              </li>
            ))}
          </ol>
          <p className="text-sm text-muted-foreground">{START[t.start]}</p>
        </Card>
        {t.example && (
          <Card className="space-y-3">
            <CardTitle>Data it expects</CardTitle>
            <p className="text-sm text-muted-foreground">The other app should send something like this. Tests use this example.</p>
            <pre tabIndex={0} aria-label="Example data" className="overflow-x-auto rounded-md border bg-surface p-3 font-mono text-xs">{t.example}</pre>
          </Card>
        )}
      </div>
      <div className="space-y-4">
        {canCopy ? <CopyButton slug={t.slug} /> : <p className="text-sm text-muted-foreground">Your role can look at templates but not copy them.</p>}
        {canCopy && <p className="text-sm text-muted-foreground">You get your own draft. Nothing runs until you publish it.</p>}
        <Card className="space-y-3">
          <CardTitle>Accounts</CardTitle>
          <ul className="space-y-3">
            {t.accounts.map((a) => (
              <li key={a.connector} className="flex items-center justify-between gap-3 text-sm">
                <span><span className="block font-medium">{a.name}</span><span className="text-muted-foreground">{a.reason}</span></span>
                {a.connected ? <Badge status="success">Connected</Badge> : <Link href={`/connections/connect/${a.connector}`} aria-label={`Connect ${a.name}`} className="underline underline-offset-4">Connect</Link>}
              </li>
            ))}
          </ul>
        </Card>
        {t.toFill.length > 0 && <Notes title="You fill in"><ul className="list-disc space-y-1 pl-5">{t.toFill.map((f) => <li key={f}>{f}</li>)}</ul></Notes>}
        <Notes title="Real actions"><p>{t.sideEffects}</p></Notes>
        <Notes title="Usage"><p>{t.usage} About {t.cost} a run at most, at example prices.</p></Notes>
      </div>
    </div>
  );
}

const Notes = ({ title, children }: { title: string; children: ReactNode }) => (
  <Card className="space-y-2"><CardTitle>{title}</CardTitle><div className="text-sm text-muted-foreground">{children}</div></Card>
);
