"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { DAILY, DAILY_LABELS } from "./sample-data";

const W = 560, H = 180, PAD = { l: 28, r: 8, t: 8, b: 24 };
const max = Math.max(...DAILY);
const ticks = [0, Math.round(max / 2), max];

/** One series, so no legend. Bars are thin, rounded at the top, and sit on a quiet baseline. */
export function SpendChart() {
  const [hover, setHover] = useState<number | null>(null);
  const [table, setTable] = useState(false);
  const slot = (W - PAD.l - PAD.r) / DAILY.length;
  const y = (v: number) => PAD.t + (H - PAD.t - PAD.b) * (1 - v / max);

  return (
    <Card className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div><CardTitle>Spend per day</CardTitle><CardDescription>Last 14 days, in dollars.</CardDescription></div>
        <Button variant="ghost" size="sm" aria-pressed={table} onClick={() => setTable((t) => !t)}>{table ? "Show chart" : "Show as table"}</Button>
      </div>
      {table ? (
        <table className="w-full text-sm"><thead><tr className="text-left text-muted-foreground"><th className="py-1 font-medium">Day</th><th className="py-1 font-medium">Spend</th></tr></thead>
          <tbody className="divide-y">{DAILY.map((v, i) => <tr key={i}><td className="py-1.5">{DAILY_LABELS[i]}</td><td>${v}</td></tr>)}</tbody></table>
      ) : (
        <div className="relative">
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Daily spend for 14 days. Highest day $${max}. Use the table view for exact values.`} className="w-full">
            {ticks.map((t) => (
              <g key={t}><line x1={PAD.l} x2={W - PAD.r} y1={y(t)} y2={y(t)} stroke="rgb(var(--border))" strokeWidth="1" /><text x={PAD.l - 6} y={y(t) + 4} textAnchor="end" fontSize="11" fill="rgb(var(--muted-foreground))">${t}</text></g>
            ))}
            {DAILY.map((v, i) => {
              const x = PAD.l + slot * i + slot / 2;
              const h = H - PAD.b - y(v);
              return (
                <g key={i} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
                  <rect x={x - slot / 2} y={PAD.t} width={slot} height={H - PAD.t - PAD.b} fill="transparent" />
                  <path d={`M${x - 5},${y(v) + h} V${y(v) + 4} a4,4 0 0 1 4,-4 h2 a4,4 0 0 1 4,4 V${y(v) + h} Z`} fill={hover === i ? "rgb(var(--foreground))" : "rgb(var(--muted-foreground))"} />
                  <text x={x} y={H - 6} textAnchor="middle" fontSize="11" fill="rgb(var(--muted-foreground))">{DAILY_LABELS[i]}</text>
                </g>
              );
            })}
          </svg>
          {hover !== null && (
            <div role="status" className="pointer-events-none absolute right-2 top-0 rounded-md border bg-background px-3 py-1.5 text-sm shadow">Day {DAILY_LABELS[hover]}: <strong>${DAILY[hover]}</strong></div>
          )}
        </div>
      )}
    </Card>
  );
}
