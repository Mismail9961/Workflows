import Link from "next/link";
import { Button } from "@/components/ui/button";

export function ClosingCta() {
  return (
    <section aria-labelledby="cta-title" className="px-4 pb-24 md:px-8">
      <div className="dot-grid-inverse mx-auto flex max-w-wide flex-col items-center gap-8 rounded-2xl bg-foreground px-6 py-20 text-center text-background md:py-28">
        <h2 id="cta-title" className="max-w-3xl text-4xl font-semibold leading-none tracking-[-0.045em] md:text-7xl">
          Your first automation is <span className="accent">one sentence away</span>
        </h2>
        <Button asChild size="lg" className="bg-background text-foreground hover:bg-background/90">
          <Link href="/signup">Get started free</Link>
        </Button>
      </div>
    </section>
  );
}
