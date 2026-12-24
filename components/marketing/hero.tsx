import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { FlowPreview } from "./flow-preview";

export function Hero() {
  return (
    <section className="dot-grid overflow-hidden">
      <div className="mx-auto flex max-w-wide flex-col items-center px-4 pb-20 pt-20 text-center md:px-8 md:pt-28">
        <p className="inline-flex animate-rise items-center gap-2.5 rounded-full border bg-background py-1.5 pl-2 pr-4 text-sm text-muted-foreground">
          <span className="rounded-full bg-foreground px-2 py-0.5 font-mono text-[11px] text-background">PREVIEW</span>
          Free while we build
        </p>
        <h1 className="mt-7 max-w-5xl animate-rise text-[2.5rem] font-semibold leading-[0.98] tracking-[-0.045em] [animation-delay:120ms] min-[400px]:text-5xl sm:text-6xl md:text-8xl">
          Describe the task. <span className="accent block">Watch it run itself.</span>
        </h1>
        <p className="mt-7 max-w-xl animate-rise text-lg leading-relaxed text-muted-foreground [animation-delay:240ms] md:text-xl">
          Tell us what you want done in plain words. We ask what is missing, show you every step, and only go live when you say so.
        </p>
        <div className="mt-9 flex w-full animate-rise flex-col items-center justify-center gap-3 [animation-delay:320ms] sm:w-auto sm:flex-row">
          <Button asChild size="lg" className="w-full sm:w-auto">
            <Link href="/signup">Get started free<ArrowRight aria-hidden /></Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="w-full sm:w-auto"><Link href="#how">See how it works</Link></Button>
        </div>
        <FlowPreview />
      </div>
    </section>
  );
}
