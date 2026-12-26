import { describe, expect, it, vi } from "vitest";
import { Autosaver, type SaveResult } from "@/lib/workflow/autosave";
import { addNode, changeNode, connect, duplicate, emptyGraph, linkProblem, reconnect, removeItems, tidy } from "@/lib/workflow/edit";
import { graphSchema, type Graph } from "@/lib/workflow/graph";
import { commit, redo, startHistory, undo } from "@/lib/workflow/history";
import { validateGraph } from "@/lib/workflow/validate";

/** start -> step-2 (if) -> yes: step-3, no: step-4 */
function sample() {
  let g = addNode(emptyGraph("Test"), "logic.if", "step-1").graph;
  g = addNode(g, "logic.delay", "step-2").graph;
  return addNode(g, "data.transform", "step-2").graph;
}
const lines = (g: Graph) => g.edges.map((e) => `${e.source}.${e.sourcePort}>${e.target}`);

describe("editing", () => {
  it("places, connects and fills free paths in order", () => {
    const g = sample();
    expect(lines(g)).toEqual(["step-1.out>step-2", "step-2.true>step-3", "step-2.false>step-4"]);
    expect(new Set(g.nodes.map((n) => JSON.stringify(n.position))).size).toBe(4);
    expect(graphSchema.safeParse(g).success).toBe(true);
  });

  it("swaps the start and keeps its lines", () => {
    const { graph, id } = addNode(sample(), "trigger.schedule");
    expect(id).toBe("step-1");
    expect(graph.nodes.filter((n) => n.type.startsWith("trigger."))).toHaveLength(1);
    expect(lines(graph)).toEqual(lines(sample()));
  });

  it("can add a start again after deleting it", () => {
    const { graph, id } = addNode(removeItems(sample(), ["step-1"]), "trigger.webhook");
    expect(graph.trigger.nodeId).toBe(id);
    expect(validateGraph(graph).some((i) => i.message.includes("Add a step that starts"))).toBe(false);
  });

  it("refuses loops, repeats and lines into the start", () => {
    const g = sample();
    expect(linkProblem(g, { source: "step-3", sourcePort: "out", target: "step-2" })).toContain("loop");
    expect(linkProblem(g, { source: "step-3", sourcePort: "out", target: "step-3" })).toContain("loop");
    expect(linkProblem(g, { source: "step-3", sourcePort: "out", target: "step-1" })).toContain("start");
    expect(linkProblem(g, { source: "step-1", sourcePort: "out", target: "step-2" })).toContain("already");
    expect(connect(g, { source: "step-3", sourcePort: "out", target: "step-2" })).toBe(g);
    expect(lines(reconnect(g, "edge-3", { source: "step-3", sourcePort: "out", target: "step-4" }))[2]).toBe("step-3.out>step-4");
  });

  it("removes a step with its lines", () => {
    const g = removeItems(sample(), ["step-2"]);
    expect([g.nodes.length, g.edges.length]).toEqual([3, 0]);
    expect(removeItems(sample(), [], ["edge-1"]).edges).toHaveLength(2);
  });

  it("copies steps with the lines between them, but not the start", () => {
    const { graph, ids } = duplicate(sample(), ["step-1", "step-2", "step-3"]);
    expect(ids).toEqual(["step-5", "step-6"]);
    expect(lines(graph).slice(3)).toEqual(["step-5.true>step-6"]);
    expect(graph.nodes.at(-1)!.config).not.toBe(sample().nodes[2]!.config);
  });

  it("drops the line of a removed path only", () => {
    let g = addNode(emptyGraph("T"), "logic.switch").graph;
    g = changeNode(g, "step-2", { config: { value: "{{x}}", cases: [{ id: "case-a", value: "A" }, { id: "case-b", value: "B" }] } });
    g = addNode(addNode(g, "logic.delay", "step-2").graph, "logic.delay", "step-2").graph;
    expect(lines(g).slice(1)).toEqual(["step-2.case-a>step-3", "step-2.case-b>step-4"]);
    g = changeNode(g, "step-2", { config: { value: "{{x}}", cases: [{ id: "case-b", value: "B" }] } });
    expect(lines(g).slice(1)).toEqual(["step-2.case-b>step-4"]);
  });

  it("tidies into columns without overlaps", () => {
    const g = tidy(sample());
    expect(g.nodes.map((n) => n.position.x)).toEqual([0, 300, 600, 600]);
    expect(g.nodes[2]!.position.y).not.toBe(g.nodes[3]!.position.y);
  });
});

describe("undo", () => {
  it("goes back and forward, and a new change clears redo", () => {
    let h = commit(commit(startHistory("a"), "b", 0), "c", 0);
    h = undo(undo(h));
    expect(h.present).toBe("a");
    expect(undo(h).present).toBe("a");
    expect(redo(h).present).toBe("b");
    expect(redo(commit(redo(h), "d", 0)).present).toBe("d");
  });

  it("groups quick typing in one field", () => {
    let h = commit(startHistory(""), "h", 0, "name");
    h = commit(commit(h, "hi", 500, "name"), "hi x", 5000, "name");
    expect(undo(h).present).toBe("hi");
    expect(undo(undo(h)).present).toBe("");
  });
});

describe("autosave", () => {
  const setup = (results: (SaveResult | Error)[]) => {
    const calls: [string, number][] = [];
    const statuses: string[] = [];
    const saver = new Autosaver("a", 1, async (value: string, revision) => {
      calls.push([value, revision]);
      const result = results.shift()!;
      if (result instanceof Error) throw result;
      return result;
    }, (s) => statuses.push(s), 100);
    return { saver, calls, statuses };
  };

  it("waits for a pause, then saves the last state with the right revision", async () => {
    vi.useFakeTimers();
    const { saver, calls } = setup([{ revision: 2 }, { revision: 3 }]);
    saver.change("b"); saver.change("c");
    await vi.advanceTimersByTimeAsync(150);
    saver.change("d");
    await vi.advanceTimersByTimeAsync(150);
    expect(calls).toEqual([["c", 1], ["d", 2]]);
    expect(saver.status).toBe("saved");
    vi.useRealTimers();
  });

  it("saves changes made while a save was running", async () => {
    vi.useFakeTimers();
    const { saver, calls } = setup([{ revision: 2 }, { revision: 3 }]);
    saver.change("b");
    const first = saver.flush();
    saver.change("c");
    await first;
    expect(saver.status).toBe("unsaved");
    await vi.advanceTimersByTimeAsync(150);
    expect(calls).toEqual([["b", 1], ["c", 2]]);
    vi.useRealTimers();
  });

  it("keeps the change after a failure, and never overwrites after a conflict", async () => {
    const { saver, calls } = setup([new Error("offline"), { conflict: true }]);
    saver.change("b");
    await saver.flush();
    expect(saver.status).toBe("error");
    await saver.flush();
    expect(saver.status).toBe("conflict");
    saver.change("c");
    await saver.flush();
    expect(calls).toHaveLength(2);
  });
});
