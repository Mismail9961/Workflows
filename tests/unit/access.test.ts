import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { safeNext } from "@/lib/auth/schemas";

const files = (dir: string, name: string) =>
  readdirSync(dir, { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(name)).map((f) => `${dir}/${f}`);

describe("access checks", () => {
  // Layouts are not re-run on every navigation, so each page has to check for itself.
  it.each([...files("app/(app)", "page.tsx"), ...files("app/editor", "page.tsx")])("%s checks the role", (file) => {
    expect(readFileSync(file, "utf8")).toMatch(/await requirePageAccess\("/);
  });

  it.each(files("app/onboarding", "page.tsx"))("%s needs a login", (file) => {
    expect(readFileSync(file, "utf8")).toMatch(/await require(User|PageAccess)\(/);
  });

  it.each(files("app/api", "route.ts"))("%s checks the role", (file) => {
    const handlers = readFileSync(file, "utf8").split(/^export async function /m).slice(1);
    expect(handlers.length).toBeGreaterThan(0);
    for (const handler of handlers) expect(handler).toMatch(file.includes("/hooks/") ? /await acceptWebhook\(/ : /await requirePermission\("/); // webhooks have a secret address instead of a role
  });

  it.each(["app/actions/team.ts", "app/actions/settings.ts", "app/actions/automations.ts", "app/actions/runs.ts", "app/actions/builder.ts", "app/actions/connections.ts", "app/actions/publishing.ts", "app/actions/budgets.ts", "app/actions/alerts.ts", "app/actions/fixes.ts", "app/actions/templates.ts", "app/actions/search.ts"])("every action in %s checks access", (file) => {
    const actions = readFileSync(file, "utf8").split(/^export async function /m).slice(1);
    expect(actions.length).toBeGreaterThan(0);
    for (const action of actions) expect(action).toMatch(/(withPermission|await requirePermission)\("|await requireUser\(/);
  });
});

describe("safeNext", () => {
  it.each(["/dashboard", "/invite/a-B_1"])("allows %s", (path) => expect(safeNext(path)).toBe(path));
  it.each(["https://evil.com", "//evil.com", "/\\evil.com", "/a\\b", "javascript:alert(1)", "", null])("refuses %s", (path) => {
    expect(safeNext(path)).toBeUndefined();
  });
});
