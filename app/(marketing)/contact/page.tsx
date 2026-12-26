import type { Metadata } from "next";
import { APP_NAME } from "@/components/layout/brand";
import { Column } from "@/components/marketing/page-bands";
import { PageIntro } from "@/components/marketing/page-intro";
import { ArrowButton } from "@/components/ui/arrow-button";

export const metadata: Metadata = { title: "Contact", description: `How to reach ${APP_NAME}.` };

const TOPICS = [
  { title: "Help with an automation", text: "Tell us its name, what you expected and what happened. The page of the failed run shows the error." },
  { title: "Your data", text: "Ask for a copy of your data, a correction, or for your account to be deleted. Write from the address you signed up with." },
  { title: "A security problem", text: "Describe how to repeat it, and please give us time to fix it before you share it with others." },
];

export default function ContactPage() {
  const email = process.env.CONTACT_EMAIL;
  return (
    <>
      <PageIntro eyebrow="Contact" title="Talk to Us">
        {email
          ? <p>Write to <a href={`mailto:${email}`} className="break-words font-medium text-foreground underline underline-offset-4">{email}</a>.</p>
          : <p>Our contact address is not set up yet. Please check back soon.</p>}
        <p className="mt-3">Never send passwords or keys. We will not ask for them.</p>
      </PageIntro>
      <Column>
        <ul className="grid border-b md:grid-cols-3">
          {TOPICS.map((t) => (
            <li key={t.title} className="space-y-3 border-b p-6 last:border-b-0 md:border-b-0 md:border-r md:p-10 md:last:border-r-0">
              <h2 className="text-xl font-medium tracking-tight">{t.title}</h2>
              <p className="leading-relaxed text-muted-foreground">{t.text}</p>
            </li>
          ))}
        </ul>
        <div className="flex flex-col gap-3 px-6 py-10 sm:flex-row md:px-10">
          <ArrowButton href="/#faq">Read common questions</ArrowButton>
          <ArrowButton href="/security" variant="outline">How we protect data</ArrowButton>
        </div>
      </Column>
    </>
  );
}
