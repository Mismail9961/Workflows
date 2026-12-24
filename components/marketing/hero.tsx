import { ArrowButton } from "@/components/ui/arrow-button";
import { FlowPreview } from "./flow-preview";

/** A small square on each corner of the highlighted word, like a selection box. */
function Handles() {
  return (
    <>
      {["-left-1 -top-1", "-right-1 -top-1", "-bottom-1 -left-1", "-bottom-1 -right-1"].map((p) => (
        <span key={p} aria-hidden className={`absolute size-2 border border-accent bg-background ${p}`} />
      ))}
    </>
  );
}

// Dark in both themes: the `dark` class pins this section to the dark tokens.
export function Hero() {
  return (
    <section className="dark relative overflow-hidden border-b bg-background text-foreground">
      <div aria-hidden className="dot-grid absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
      <div aria-hidden className="absolute left-1/2 top-[38%] h-[520px] w-[900px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/20 blur-[120px]" />
      <div className="relative mx-auto flex max-w-wide flex-col items-center px-4 pb-20 pt-20 text-center md:px-8 md:pt-28">
        <p className="animate-rise font-mono text-sm uppercase tracking-[0.2em] text-accent">Describe. Test. Publish.</p>
        <h1 className="mt-6 max-w-5xl animate-rise text-[2.5rem] font-medium leading-[1.04] tracking-[-0.04em] [animation-delay:120ms] min-[400px]:text-5xl sm:text-6xl md:text-7xl lg:text-8xl">
          Describe the task. Watch it{" "}
          <span className="relative inline-block border border-accent bg-accent/15 px-3">
            run
            <Handles />
          </span>{" "}
          itself.
        </h1>
        <p className="mt-7 max-w-2xl animate-rise text-lg leading-relaxed text-muted-foreground [animation-delay:240ms] md:text-xl">
          Tell us what you want done in plain words. We ask what is missing, show you every step, and only go live when you say so.
        </p>
        <div className="mt-10 flex w-full animate-rise flex-col justify-center gap-3 [animation-delay:320ms] sm:w-auto sm:flex-row">
          <ArrowButton href="/signup">Get started free</ArrowButton>
          <ArrowButton href="#how" variant="outline">See how it works</ArrowButton>
        </div>
        <FlowPreview />
      </div>
    </section>
  );
}
