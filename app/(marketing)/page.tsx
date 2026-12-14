import Link from "next/link";
import { Brand } from "@/components/layout/brand";
import { Button } from "@/components/ui/button";

const STEPS = [
  { title: "Describe it", text: "Say what you want done, in your own words." },
  { title: "Answer a few questions", text: "We ask for anything that is missing before building." },
  { title: "Check and publish", text: "See every step, test it, then switch it on." },
];

export default function LandingPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 md:px-8">
      <header className="flex h-topbar items-center justify-between">
        <Brand />
        <Button asChild variant="ghost" size="sm">
          <Link href="/login">Log in</Link>
        </Button>
      </header>
      <main>
        <section className="py-24">
          <h1 className="max-w-2xl text-4xl font-semibold">Describe the task. Get an automation you can see and control.</h1>
          <p className="mt-4 max-w-xl text-lg text-muted-foreground">
            Connect your apps, review each step, and publish only when you are ready.
          </p>
          <Button asChild size="lg" className="mt-8">
            <Link href="/signup">Get started</Link>
          </Button>
        </section>
        <ol className="grid gap-px overflow-hidden rounded-lg border bg-border md:grid-cols-3">
          {STEPS.map((step, index) => (
            <li key={step.title} className="bg-background p-8">
              <p className="text-sm text-muted-foreground">Step {index + 1}</p>
              <h2 className="mt-2 text-lg font-medium">{step.title}</h2>
              <p className="mt-1 text-muted-foreground">{step.text}</p>
            </li>
          ))}
        </ol>
      </main>
      <footer className="py-12 text-sm text-muted-foreground">Early preview.</footer>
    </div>
  );
}
