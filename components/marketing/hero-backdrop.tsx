// Moving background for the dark hero: drifting light, a grid floor that scrolls toward the
// viewer, and light pulses running along thin lines. Decoration only; reduced motion stops it.

const BEAMS = [
  { top: "22%", delay: "0s", duration: "7s" },
  { top: "41%", delay: "2.4s", duration: "9s" },
  { top: "63%", delay: "4.1s", duration: "8s" },
];

export function HeroBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="dot-grid absolute inset-0 opacity-50 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" />

      <div className="absolute left-[18%] top-[12%] size-[480px] animate-drift rounded-full bg-accent/25 blur-[120px]" />
      <div
        className="absolute right-[12%] top-[30%] size-[420px] animate-drift rounded-full bg-accent/15 blur-[120px]"
        style={{ animationDelay: "-8s", ["--drift-x" as string]: "-90px", ["--drift-y" as string]: "70px" }}
      />
      <div
        className="absolute bottom-[-10%] left-1/2 h-[300px] w-[700px] -translate-x-1/2 animate-drift rounded-full bg-foreground/[0.06] blur-[100px]"
        style={{ animationDelay: "-4s", ["--drift-x" as string]: "40px", ["--drift-y" as string]: "-30px" }}
      />

      {BEAMS.map((b) => (
        <div key={b.top} className="absolute inset-x-0 h-px bg-border/60" style={{ top: b.top }}>
          <span
            className="absolute -top-px left-0 h-[3px] w-40 animate-beam motion-reduce:hidden bg-gradient-to-r from-transparent via-accent to-transparent"
            style={{ animationDelay: b.delay, animationDuration: b.duration }}
          />
        </div>
      ))}

      <div className="absolute inset-x-0 bottom-0 h-[45%] [perspective:520px]">
        <div
          className="absolute inset-x-[-50%] bottom-0 top-0 origin-bottom animate-grid-pan [transform:rotateX(62deg)] [mask-image:linear-gradient(to_top,black,transparent_85%)]"
          style={{
            backgroundImage:
              "linear-gradient(rgb(var(--border)) 1px, transparent 1px), linear-gradient(90deg, rgb(var(--border)) 1px, transparent 1px)",
            backgroundSize: "64px 64px",
          }}
        />
      </div>
    </div>
  );
}
