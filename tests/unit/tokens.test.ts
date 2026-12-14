import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync("app/globals.css", "utf8");

function luminance(token: string): number {
  const match = css.match(new RegExp(`--${token}: ([\\d.]+) ([\\d.]+)% ([\\d.]+)%`));
  if (!match) throw new Error(`Missing token --${token}`);
  const h = Number(match[1]);
  const s = Number(match[2]) / 100;
  const l = Number(match[3]) / 100;
  const channel = (n: number) => {
    const k = (n + h / 30) % 12;
    const v = l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(0) + 0.7152 * channel(8) + 0.0722 * channel(4);
}

function contrast(a: string, b: string): number {
  const [hi = 0, lo = 0] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe("design tokens", () => {
  const text = ["foreground", "muted-foreground", "success", "warning", "danger", "info"];
  const surfaces = ["background", "surface", "muted"];

  it.each(text.flatMap((t) => surfaces.map((s) => [t, s] as const)))("%s on %s is readable", (t, s) => {
    expect(contrast(t, s)).toBeGreaterThanOrEqual(4.5);
  });

  it("primary button text is readable", () => {
    expect(contrast("primary-foreground", "primary")).toBeGreaterThanOrEqual(4.5);
  });
});
