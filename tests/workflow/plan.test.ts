import { describe, expect, it } from "vitest";
import { addNode, connect, emptyGraph } from "@/lib/workflow/edit";
import { planNext, type StepState, type StepStatus } from "@/lib/workflow/plan";
import { preview, redact, redactText, storable } from "@/lib/security/redact";
import { newBudget, renderJson } from "@/lib/workflow/template";

/** 1 -> 2 (if) -> yes: 3, no: 4; both lead to 5 */
function diamond() {
  let g = addNode(emptyGraph("T"), "logic.if", "step-1").graph;
  g = addNode(addNode(g, "logic.delay", "step-2").graph, "logic.delay", "step-2").graph;
  g = addNode(g, "logic.delay", "step-3").graph;
  return connect(g, { source: "step-4", sourcePort: "out", target: "step-5" });
}
const s = (n: number, status: StepStatus, port: string | null = null): StepState => ({ nodeId: `step-${n}`, status, port });

describe("planNext", () => {
  const g = diamond();
  it("starts at the start", () => expect(planNext(g, []).ready).toEqual(["step-1"]));
  it("takes one path, skips the other and still joins", () => {
    const first = planNext(g, [s(1, "succeeded"), s(2, "succeeded", "true")]);
    expect(first).toMatchObject({ ready: ["step-3"], skipped: ["step-4"], complete: false });
    expect(planNext(g, [s(1, "succeeded"), s(2, "succeeded", "true"), s(4, "skipped"), s(3, "succeeded")]).ready).toEqual(["step-5"]);
  });
  it("waits for every branch before joining", () => {
    const both = { ...g, edges: g.edges.map((e) => (e.source === "step-2" ? { ...e, sourcePort: "true" } : e)) };
    const steps = [s(1, "succeeded"), s(2, "succeeded", "true"), s(3, "succeeded"), s(4, "waiting")];
    expect(planNext(both, steps)).toEqual({ ready: [], skipped: [], complete: false });
  });
  it("runs failed and stopped steps again", () => {
    expect(planNext(g, [s(1, "succeeded"), s(2, "failed")]).ready).toEqual(["step-2"]);
  });
  it("skips everything after an unconnected path and completes", () => {
    const cut = { ...g, edges: g.edges.filter((e) => e.sourcePort !== "true") };
    const plan = planNext(cut, [s(1, "succeeded"), s(2, "succeeded", "true")]);
    expect(plan.ready).toEqual([]);
    expect(plan.skipped.sort()).toEqual(["step-4", "step-5"]);
    expect(plan.complete).toBe(true);
  });
});

describe("redaction", () => {
  it.each(["Authorization: Bearer abcdef123456", "sk-ant-abc123def456ghi", "https://me:hunter22@host/x", "https://x.io/?api_key=hunter22&a=1", "AKIAABCDEFGHIJKLMNOP", "xoxb-1234567890-abc"])("hides %s", (text) => {
    const safe = redactText(text);
    expect(safe).toContain("••••");
    expect(safe).not.toMatch(/abcdef123456|abc123def|hunter22|ABCDEFGHIJ|1234567890/);
  });
  it("hides by field name, at any depth, and keeps the rest", () => {
    expect(redact({ user: "Sam", nested: [{ apiKey: "x", refresh_token: "y", total: 3 }] }))
      .toEqual({ user: "Sam", nested: [{ apiKey: "••••••••", refresh_token: "••••••••", total: 3 }] });
  });
  it("leaves normal text alone", () => expect(redactText("Order 42 shipped to sam@example.com")).toBe("Order 42 shipped to sam@example.com"));
  it("shortens previews", () => expect(preview("a".repeat(9000)).length).toBeLessThan(4100));
  it("removes what Postgres cannot store", () => expect(storable({ "a\0": "b\0\ud800", u: undefined })).toEqual({ a: "b\ufffd" }));
});

it("stops a small template from producing a huge text", () => {
  const data = { big: "x".repeat(1_000_000) };
  expect(() => renderJson(Array.from({ length: 6 }, () => "{{big}}"), data, newBudget())).toThrow("too much text");
});
