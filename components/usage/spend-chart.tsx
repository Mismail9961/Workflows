"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { money } from "@/lib/format";

const W = 560, H = 180, PAD = { l: 64, r: 8, t: 14, b: 24 };

/** The next 2, 4 or 10 above the highest day, so half of it is a round number too. */
function roundUp(value: number): number {
  const size = 10 ** Math.floor(Math.log10(value));
  return ([2, 4].find((n) => n * size >= value) ?? 10) * size;
}
const dayName = (day: string) => new Date(`${day}T00:00:00Z`).toLocaleDateString("en", { month: "short", day: "numeric", timeZone: "UTC" });

/** One series, so no legend. Bars are thin, rounded at the top, and sit on a quiet baseline. */
export function SpendChart({ days }: { days: { day: string; micros: number }[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const [table, setTable] = useState(false);
  const highest = Math.max(...days.map((d) => d.micros));
  const max = roundUp(highest || 1_000_000);
  const slot = (W - PAD.l - PAD.r) / days.length;
  const y = (v: number) => PAD.t + (H - PAD.t - PAD.b) * (1 - v / max);

  return (
    <Card className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div><CardTitle>Spend per day</CardTitle><CardDescription>{highest ? "Last 14 days, in dollars. Days are in UTC." : "Nothing spent in the last 14 days. It appears here once an automation runs live."}</CardDescription></div>
        {highest > 0 && <Button variant="ghost" size="sm" aria-pressed={table} onClick={() => setTable((t) => !t)}>{table ? "Show chart" : "Show as table"}</Button>}
      </div>
      {highest > 0 && table && (
        <table className="w-full text-sm"><thead><tr className="text-left text-muted-foreground"><th className="py-1 font-medium">Day</th><th className="py-1 font-medium">Spend</th></tr></thead>
          <tbody className="divide-y">{days.map((d) => <tr key={d.day}><td className="py-1.5">{dayName(d.day)}</td><td>{money(d.micros)}</td></tr>)}</tbody></table>
      )}
      {highest > 0 && !table && (
        <div className="relative">
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Daily spend for 14 days. Highest day ${money(highest)}. Use the table view for exact values.`} className="w-full text-[18px] sm:text-[11px]">
            {[0, max / 2, max].map((t) => (
              <g key={t}><line x1={PAD.l} x2={W - PAD.r} y1={y(t)} y2={y(t)} stroke="rgb(var(--border))" strokeWidth="1" /><text x={PAD.l - 6} y={y(t) + 4} textAnchor="end" fill="rgb(var(--muted-foreground))">{t ? money(t) : "$0"}</text></g>
            ))}
            {days.map(({ day, micros }, i) => {
              const x = PAD.l + slot * i + slot / 2;
              const h = H - PAD.b - y(micros);
              const r = Math.min(4, h);
              return (
                <g key={day} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
                  <rect x={x - slot / 2} y={PAD.t} width={slot} height={H - PAD.t - PAD.b} fill="transparent" />
                  {h > 0 && <path d={`M${x - 5},${H - PAD.b} v${r - h} a4,${r} 0 0 1 4,${-r} h2 a4,${r} 0 0 1 4,${r} v${h - r} Z`} fill={hover === i ? "rgb(var(--foreground))" : "rgb(var(--muted-foreground))"} />}
                  <text x={x} y={H - 6} textAnchor="middle" fill="rgb(var(--muted-foreground))">{Number(day.slice(8))}</text>
                </g>
              );
            })}
          </svg>
          {hover !== null && (
            <div role="status" className="pointer-events-none absolute right-2 top-0 rounded-md border bg-background px-3 py-1.5 text-sm shadow">{dayName(days[hover]!.day)}: <strong>{money(days[hover]!.micros)}</strong></div>
          )}
        </div>
      )}
    </Card>
  );
}
