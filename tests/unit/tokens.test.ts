import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const tokens = JSON.parse(readFileSync("design-system/tokens.json", "utf8"));

function luminance(hex: string): number {
  const n = parseInt(hex.slice(1), 16);
  const channel = (v: number) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel((n >> 16) & 255) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255);
}

function contrast(a: string, b: string): number {
  const [hi = 0, lo = 0] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe.each(["light", "dark"] as const)("%s theme tokens", (theme) => {
  const base = tokens.color.semantic[theme] as Record<string, string>;
  const colors: Record<string, string> = { ...base, ...tokens.color.status[theme] };
  const text = ["foreground", "accent", "muted-foreground", "subtle-foreground", "success", "warning", "danger", "info", "running", "waiting"];
  const surfaces = ["background", "surface", "muted"];

  it.each(text.flatMap((t) => surfaces.map((s) => [t, s] as const)))("%s on %s is at least 4.5:1", (t, s) => {
    expect(contrast(colors[t]!, colors[s]!)).toBeGreaterThanOrEqual(4.5);
  });

  it("primary button text is readable", () => {
    expect(contrast(colors["primary-foreground"]!, colors["primary"]!)).toBeGreaterThanOrEqual(4.5);
  });

  it("accent button text is readable", () => {
    expect(contrast(colors["accent-foreground"]!, colors["accent"]!)).toBeGreaterThanOrEqual(4.5);
  });

  it("form control borders reach 3:1 on the background", () => {
    expect(contrast(colors["border-strong"]!, colors["background"]!)).toBeGreaterThanOrEqual(3);
  });
});
