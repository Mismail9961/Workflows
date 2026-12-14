import tokens from "../../design-system/tokens.json";
import { Row, Section } from "./section";

const surfaces = ["background", "surface", "muted", "border", "border-strong", "foreground", "muted-foreground", "subtle-foreground", "primary"];
// Full class names so Tailwind can see them.
const sizeClass: Record<string, string> = { xs: "text-xs", sm: "text-sm", base: "text-base", lg: "text-lg", xl: "text-xl", "2xl": "text-2xl", "3xl": "text-3xl", "4xl": "text-4xl", "5xl": "text-5xl" };
const radiusClass: Record<string, string> = { sm: "rounded-sm", md: "rounded-md", lg: "rounded-lg", xl: "rounded-xl" };
const shadowClass: Record<string, string> = { sm: "shadow-sm", md: "shadow-md", lg: "shadow-lg" };
const statuses = Object.keys(tokens.color.status.light);

export function TokenGallery() {
  return (
    <>
      <Section title="Colors">
        <Row label="Neutral ramp">
          {Object.keys(tokens.color.neutral).map((k) => (
            <div key={k} className="w-14 text-center text-xs"><div className="h-10 rounded-md border" style={{ background: `rgb(var(--neutral-${k}))` }} />{k}</div>
          ))}
        </Row>
        <Row label="Semantic">
          {surfaces.map((k) => (
            <div key={k} className="w-24 text-xs"><div className="h-10 rounded-md border" style={{ background: `rgb(var(--${k}))` }} />{k}</div>
          ))}
        </Row>
        <Row label="Status">
          {statuses.map((k) => (
            <div key={k} className="w-24 text-xs"><div className="h-10 rounded-md" style={{ background: `rgb(var(--${k}))` }} />{k}</div>
          ))}
        </Row>
      </Section>
      <Section title="Type">
        {Object.keys(tokens.fontSize).reverse().map((k) => (
          <p key={k} className={`${sizeClass[k]} truncate`}>{k} · Describe the task, see every step</p>
        ))}
        <p className="font-mono text-sm">Mono: run_4821 → 200 OK in 312 ms</p>
      </Section>
      <Section title="Radius and shadow">
        <Row>
          {Object.keys(tokens.radius).filter((k) => k !== "full").map((k) => (
            <div key={k} className={`grid size-16 place-items-center border text-xs ${radiusClass[k]}`}>{k}</div>
          ))}
          {Object.keys(shadowClass).map((k) => (
            <div key={k} className={`grid size-16 place-items-center rounded-lg bg-background text-xs ${shadowClass[k]}`}>shadow {k}</div>
          ))}
        </Row>
      </Section>
    </>
  );
}
