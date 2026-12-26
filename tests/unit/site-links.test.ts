import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { FOOTER_COLUMNS, HEADER_LINKS } from "@/components/marketing/site-links";

const links = [...HEADER_LINKS, ...FOOTER_COLUMNS.flatMap((c) => c.links)];

describe("public site links", () => {
  it.each(links)("%s links to a page that exists", (_label, href) => {
    const path = href.split("#")[0]!.replace(/\/$/, "");
    expect(["marketing", "auth", "app"].some((group) => existsSync(`app/(${group})${path}/page.tsx`))).toBe(true);
  });
});
