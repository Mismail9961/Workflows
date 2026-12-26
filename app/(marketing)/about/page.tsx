import type { Metadata } from "next";
import { APP_NAME } from "@/components/layout/brand";
import { ClosingCta } from "@/components/marketing/closing-cta";
import { Column, Gap } from "@/components/marketing/page-bands";
import { PageIntro } from "@/components/marketing/page-intro";
import { SectionFrame } from "@/components/marketing/section-frame";

export const metadata: Metadata = { title: "About us", description: `What ${APP_NAME} is, why we are building it and what we promise.` };

const BELIEFS = [
  { title: "Plain words first", text: "You should be able to explain a task the way you would to a colleague. We ask about whatever is missing." },
  { title: "Nothing hidden", text: "Every automation is a set of steps you can open, change and test. You can see what each run did." },
  { title: "People decide", text: "AI suggests. You check, approve and publish. Sensitive steps can wait for a person every time." },
  { title: "Limits you set", text: "Monthly budgets, roles and a pause button keep an automation from doing more than you meant." },
];

const NOW = [
  ["Works today", "Building with AI, a visual editor, tests, schedules, webhooks, approvals, budgets and alerts."],
  ["Connects to", "Gmail, Google Sheets, Slack and services that use an API key."],
  ["Still early", "This is a preview. It is free, and some things will change as we learn what people need."],
];

export default function AboutPage() {
  return (
    <>
      <PageIntro eyebrow="About us" title="Routine Work Should Run Itself">
        <p>{APP_NAME} turns a task you describe into an automation you can see, test and control. You do not need to write code.</p>
      </PageIntro>
      <div className="dot-grid">
        <Column>
          <SectionFrame id="why" eyebrow="Why we build it" title="Small Tasks Add Up">
            <div className="max-w-3xl space-y-5 text-lg leading-relaxed text-muted-foreground">
              <p>Copying a form into a sheet. Sending the same report every Monday. Telling the team that an order came in. Each takes minutes, and together they take days.</p>
              <p>Tools that automate this often expect you to think like a programmer. AI tools can be easier, but it is hard to know what they will do next.</p>
              <p className="text-foreground">We want both: as easy as asking, and as clear as a checklist.</p>
            </div>
          </SectionFrame>
        </Column>
        <Gap />
        <Column>
          <SectionFrame id="beliefs" eyebrow="What we believe" title="You Stay in Charge" flush>
            <ul className="grid md:grid-cols-2">
              {BELIEFS.map((b) => (
                <li key={b.title} className="space-y-3 border-b p-6 last:border-b-0 md:p-10 md:odd:border-r md:[&:nth-last-child(2)]:border-b-0">
                  <h3 className="text-xl font-medium tracking-tight">{b.title}</h3>
                  <p className="max-w-md leading-relaxed text-muted-foreground">{b.text}</p>
                </li>
              ))}
            </ul>
          </SectionFrame>
        </Column>
        <Gap />
        <Column>
          <SectionFrame id="now" eyebrow="Where we are" title="An Early Preview" flush>
            <dl>
              {NOW.map(([term, text]) => (
                <div key={term} className="grid gap-2 border-b px-6 py-8 last:border-b-0 md:grid-cols-[1fr_2fr] md:px-10">
                  <dt className="font-medium">{term}</dt>
                  <dd className="max-w-xl leading-relaxed text-muted-foreground">{text}</dd>
                </div>
              ))}
            </dl>
          </SectionFrame>
        </Column>
        <Gap />
      </div>
      <ClosingCta />
    </>
  );
}
