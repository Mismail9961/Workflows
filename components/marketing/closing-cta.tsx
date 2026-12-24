import { ArrowButton } from "@/components/ui/arrow-button";
import { SlashHeading } from "@/components/ui/slash-heading";

export function ClosingCta() {
  return (
    <section aria-labelledby="cta-title" className="dark relative overflow-hidden border-b bg-background text-foreground">
      <div aria-hidden className="dot-grid absolute inset-0 opacity-50" />
      <div aria-hidden className="absolute bottom-0 left-1/2 h-64 w-[700px] -translate-x-1/2 translate-y-1/2 rounded-full bg-accent/25 blur-[100px]" />
      <div className="relative mx-auto flex max-w-wide flex-col items-center gap-10 px-6 py-24 text-center md:py-32">
        <SlashHeading id="cta-title" className="max-w-4xl md:text-7xl">Your First Automation Is One Sentence Away</SlashHeading>
        <div className="flex flex-col gap-3 sm:flex-row">
          <ArrowButton href="/signup">Get started free</ArrowButton>
          <ArrowButton href="/login" variant="outline">Log in</ArrowButton>
        </div>
      </div>
    </section>
  );
}
