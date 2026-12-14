import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { NAV_ITEMS } from "@/components/layout/nav-items";

describe("navigation", () => {
  it.each(NAV_ITEMS)("$label links to a page that exists", ({ href }) => {
    expect(existsSync(`app/(app)${href}/page.tsx`)).toBe(true);
  });
});
