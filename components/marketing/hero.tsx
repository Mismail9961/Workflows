import Link from "next/link";
import { Button } from "@/components/ui/button";

export function Hero() {
  return (
    <section className="mx-auto max-w-page px-4 py-16 text-center md:px-8 md:py-28">
      <p className="text-sm font-medium text-muted-foreground">Early preview</p>
      <h1 className="mx-auto mt-4 max-w-3xl text-4xl font-semibold md:text-5xl">Describe the task. Get an automation you can see and control.</h1>
      <p className="mx-auto mt-6 max-w-xl text-lg text-muted-foreground">
        Connect your apps, review every step, and publish only when you are ready.
      </p>
      <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <Button asChild size="lg" className="w-full sm:w-auto"><Link href="/signup">Get started free</Link></Button>
        <Button asChild size="lg" variant="outline" className="w-full sm:w-auto"><Link href="#how">See how it works</Link></Button>
      </div>
    </section>
  );
}
