import { describe, expect, it } from "vitest";
import { graphSchema, type Graph } from "@/lib/workflow/graph";
import { buildData, lookup, references, render, renderJson } from "@/lib/workflow/template";
import { validateGraph } from "@/lib/workflow/validate";

type Edge = [string, string, string];
function graph(nodes: Record<string, [string, Record<string, unknown>]>, edges: Edge[]): Graph {
  return graphSchema.parse({
    schemaVersion: "1.0", name: "Test", trigger: { nodeId: "start" }, settings: { timezone: "UTC" },
    nodes: Object.entries(nodes).map(([id, [type, config]]) => ({ id, type, typeVersion: 1, position: { x: 0, y: 0 }, config })),
    edges: edges.map(([source, sourcePort, target], i) => ({ id: `e${i}`, source, sourcePort, target, targetPort: "in" })),
  });
}
const START: [string, Record<string, unknown>] = ["trigger.manual", {}];
const set = (value: string): [string, Record<string, unknown>] => ["data.transform", { fields: { x: value } }];
const messages = (g: Graph) => validateGraph(g).map((i) => `${i.level}: ${i.message}`).join("\n");

describe("the saved format", () => {
  const good = graph({ start: START }, []);
  it("refuses unknown keys, versions and time zones", () => {
    expect(graphSchema.safeParse({ ...good, code: "alert(1)" }).success).toBe(false);
    expect(graphSchema.safeParse({ ...good, schemaVersion: "2.0" }).success).toBe(false);
    expect(graphSchema.safeParse({ ...good, settings: { timezone: "Nowhere" } }).success).toBe(false);
  });
});

describe("checking an automation", () => {
  it("accepts branches that join again", () => {
    const g = graph({ start: START, check: ["logic.if", { left: "a", operator: "equals", right: "a" }], a: set("1"), b: set("2"), end: set("{{steps.check.y}}") },
      [["start", "out", "check"], ["check", "true", "a"], ["check", "false", "b"], ["a", "out", "end"], ["b", "out", "end"]]);
    expect(validateGraph(g)).toEqual([]);
  });

  it("needs exactly one start", () => {
    expect(messages(graph({ a: set("1") }, []))).toContain("Add a step that starts");
    expect(messages(graph({ start: START, two: START }, []))).toContain("only start one way");
    expect(messages(graph({ start: set("1"), two: START }, []))).toContain("not set as the start");
  });

  it("finds loops, broken lines and doubled lines", () => {
    const loop = graph({ start: START, a: set("1"), b: set("2") }, [["start", "out", "a"], ["a", "out", "b"], ["b", "out", "a"]]);
    expect(messages(loop)).toContain("leads back to itself");
    expect(messages(graph({ start: START, a: set("1") }, [["a", "out", "a"], ["start", "out", "a"]]))).toContain("leads back to itself");
    expect(messages(graph({ start: START }, [["start", "out", "gone"]]))).toContain("no longer exists");
    expect(messages(graph({ start: START, a: set("1") }, [["start", "true", "a"]]))).toContain("path that no longer exists");
    expect(messages(graph({ start: START, a: set("1") }, [["start", "out", "a"], ["start", "out", "a"]]))).toContain("Remove one");
    expect(messages(graph({ start: START, a: set("1") }, [["start", "out", "a"], ["a", "out", "start"]]))).toContain("back into the start");
  });

  it("only warns about a step that is not connected", () => {
    expect(validateGraph(graph({ start: START, a: set("1") }, [])).map((i) => i.level)).toEqual(["warning"]);
  });

  it("points at the setting to fix, and at data that is not there yet", () => {
    const g = graph({ start: START, a: ["slack.message", { connectionId: "", channel: "#a", text: "hi" }], b: set("{{steps.c.x}}"), c: set("1"), z: ["made.up", {}] },
      [["start", "out", "a"], ["a", "out", "b"], ["b", "out", "c"], ["c", "out", "z"]]);
    expect(validateGraph(g)).toEqual(expect.arrayContaining([
      expect.objectContaining({ nodeId: "a", field: "connectionId", message: "Choose an account." }),
      expect.objectContaining({ nodeId: "b", message: expect.stringContaining("does not come before") }),
      expect.objectContaining({ nodeId: "z", message: "This kind of step is not supported." }),
    ]));
  });
});

describe("{{ }} values", () => {
  const data = buildData([{ nodeId: "a", output: { name: "Sam", n: 1 } }, { nodeId: "b", output: { n: 2, items: [{ id: 7 }] } }]);

  it("uses the latest value, or one step's exactly", () => {
    expect(render("{{name}} {{n}} {{ steps.a.n }} {{items.0.id}}", data)).toBe("Sam 2 1 7");
  });

  it("names what is missing, and never reaches built-in properties", () => {
    expect(() => render("{{nope.x}}", data)).toThrow("There is no “nope.x”");
    for (const path of ["constructor", "__proto__", "name.length", "toString"]) expect(lookup(data, path)).toBeUndefined();
  });

  it("does not fill in values twice", () => {
    expect(render("{{a}}", { a: "{{b}}", b: "secret" })).toBe("{{b}}");
    expect(render("{{a}}", { a: "$& $1" })).toBe("$& $1");
    expect(renderJson({ a: ["{{a}}"] }, { a: "{{b}}", b: "x" })).toEqual({ a: ["{{b}}"] });
  });

  it("lists the names a step uses", () => expect(references({ a: "{{x}}", b: ["{{ y.z }}"] })).toEqual(["x", "y.z"]));
});
