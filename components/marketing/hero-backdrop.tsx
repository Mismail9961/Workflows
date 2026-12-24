import { cn } from "@/lib/utils";

// Hero background: a chain of step boxes down each side, joined by thin lines with light
// running along them, like automations at work. Decoration only; hidden on small screens.

type Panel = {
  nodes: { x: number; y: number; label: string; live?: boolean }[];
  paths: string[];
};

// Coordinates are in a 420 × 900 box anchored to each edge of the hero.
const LEFT: Panel = {
  nodes: [
    { x: 60, y: 140, label: "WEBHOOK" },
    { x: 180, y: 300, label: "IF / ELSE" },
    { x: 60, y: 470, label: "AI CALL", live: true },
    { x: 200, y: 620, label: "SLACK" },
  ],
  paths: [
    "M106 0 V140",
    "M106 172 V300 Q106 316 122 316 H180",
    "M226 332 V470 Q226 486 210 486 H152",
    "M106 502 V620 Q106 636 122 636 H200",
    "M292 636 H344 Q360 636 360 652 V900",
  ],
};

const RIGHT: Panel = {
  nodes: [
    { x: 280, y: 120, label: "SCHEDULE" },
    { x: 160, y: 280, label: "HTTP" },
    { x: 300, y: 450, label: "APPROVAL", live: true },
    { x: 180, y: 600, label: "GMAIL" },
  ],
  paths: [
    "M326 0 V120",
    "M326 152 V280 Q326 296 310 296 H252",
    "M206 312 V450 Q206 466 222 466 H300",
    "M346 482 V600 Q346 616 330 616 H272",
    "M180 616 H76 Q60 616 60 632 V900",
  ],
};

function FlowPanel({ panel, side, offset }: { panel: Panel; side: "left" | "right"; offset: number }) {
  return (
    <svg
      viewBox="0 0 420 900"
      className={cn(
        "absolute top-0 hidden h-[900px] w-[420px] xl:block",
        side === "left"
          ? "left-0 [mask-image:linear-gradient(to_right,black_55%,transparent)]"
          : "right-0 [mask-image:linear-gradient(to_left,black_55%,transparent)]",
      )}
    >
      {panel.paths.map((d) => <path key={d} d={d} fill="none" stroke="rgb(var(--border-strong) / 0.35)" strokeWidth="1" />)}
      {panel.paths.map((d, i) => (
        <path
          key={`${d}-light`}
          d={d}
          pathLength={100}
          fill="none"
          stroke="rgb(var(--accent))"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray="14 200"
          strokeDashoffset="100"
          className="animate-trace motion-reduce:hidden"
          style={{ animationDelay: `${offset + i * 1.2}s` }}
        />
      ))}
      {panel.nodes.map((n) => (
        <g key={n.label}>
          <rect
            x={n.x} y={n.y} width="92" height="32" rx="2"
            fill="rgb(var(--surface))"
            stroke={n.live ? "rgb(var(--accent))" : "rgb(var(--border-strong) / 0.5)"}
            className={n.live ? "animate-pulse" : undefined}
          />
          <text
            x={n.x + 46} y={n.y + 20} textAnchor="middle"
            className="fill-muted-foreground font-mono text-[9px] tracking-wider"
          >
            {n.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

export function HeroBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="dot-grid absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" />
      <div className="absolute left-1/2 top-[30%] h-[420px] w-[760px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/15 blur-[120px]" />
      <FlowPanel panel={LEFT} side="left" offset={0} />
      <FlowPanel panel={RIGHT} side="right" offset={0.6} />
    </div>
  );
}
