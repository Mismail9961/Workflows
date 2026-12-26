import { describe, expect, it } from "vitest";
import { admin } from "../accounts/helpers";
import { cancelRun, getRun, listRuns, retryRun } from "@/lib/runs/store";
import { StepError, type HttpResponse } from "@/lib/workflow/node";
import { claim, work } from "@/worker/queue";
import { build, drain, http, labels, makeDue, services, start, status, t, worker } from "./helpers";

describe("running", () => {
  it("passes data along, takes one path and skips the other", async () => {
    const id = await start(build(
      ["logic.if", { left: "{{total}}", operator: "greater", right: "100" }],
      ["data.transform", { fields: { size: "big {{total}}" } }, "step-2"],
      ["data.transform", { fields: { size: "small" } }, "step-2"],
    ), "live", { total: 250 });
    await drain();
    expect(await labels(id)).toEqual({ "step-1": "succeeded", "step-2": "succeeded", "step-3": "succeeded", "step-4": "skipped" });
    const run = (await getRun(t.a, id))!;
    expect(run.steps.find((s) => s.nodeId === "step-3")!.output).toContain("big 250");
    expect(run.logs.at(-1)).toContain("Run finished");
  });

  it("mock runs touch nothing outside, even with waits, approvals and missing accounts", async () => {
    const id = await start(build(http("POST"), ["logic.delay", { amount: 3, unit: "days" }], ["approval", { message: "Ok?" }], ["slack.message", { connectionId: "", channel: "#a", text: "hi" }]), "mock");
    await drain();
    expect(await status(id)).toBe("succeeded");
    expect(t.calls).toHaveLength(0);
  });

  it("waits without holding the worker, then continues", async () => {
    const id = await start(build(["logic.delay", { amount: 2, unit: "days" }], http("GET")));
    await drain();
    expect(await status(id)).toBe("waiting");
    expect(t.calls).toHaveLength(0);
    await makeDue(id);
    await drain();
    expect(await status(id)).toBe("succeeded");
  });

  it("refuses to start an unfinished automation", async () => {
    await expect(start(build(["logic.if", { left: "", operator: "equals", right: "" }]))).rejects.toThrow("Fix this first");
  });
});

describe("failures", () => {
  it("tries reading again by itself, but never repeats a sending step that may have worked", async () => {
    t.reply = () => { throw new StepError("Could not reach the web service.", true); };
    const [read, send] = [await start(build(http("GET"))), await start(build(http("POST")))];
    await drain();
    expect(await labels(read)).toMatchObject({ "step-2": "retrying" });
    expect(await status(send)).toBe("failed");
    for (let i = 0; i < 2; i++) { await makeDue(read); await drain(); }
    expect(await status(read)).toBe("failed");
    expect(t.calls.filter((c) => c.method === "GET")).toHaveLength(3);
    expect(t.calls.filter((c) => c.method === "POST")).toHaveLength(1);
  });

  it("does repeat a sending step when the service said it did nothing", async () => {
    let n = 0;
    t.reply = () => ({ status: n++ ? 200 : 429, body: "" });
    const id = await start(build(http("POST")));
    await drain();
    await makeDue(id);
    await drain();
    expect(await status(id)).toBe("succeeded");
  });

  it("retrying by hand repeats only the failed step", async () => {
    t.reply = (r) => ({ status: r.url.endsWith("two") && t.calls.length < 3 ? 400 : 200, body: "" });
    const id = await start(build(http("POST", "https://api.example.com/one"), http("POST", "https://api.example.com/two")));
    await drain();
    expect(await status(id)).toBe("failed");
    expect(await retryRun(t.a, id)).toBe(true);
    expect(await retryRun(t.a, id)).toBe(false);
    await drain();
    expect(await status(id)).toBe("succeeded");
    expect(t.calls.map((c) => c.url.slice(-3))).toEqual(["one", "two", "two"]);
  });

  it("after a crash, another worker continues but does not send again", async () => {
    const [read, send] = [await start(build(http("GET"))), await start(build(http("POST")))];
    for (const id of [read, send]) {
      // A worker that claims the job, starts the step and then never comes back.
      t.reply = () => new Promise(() => {});
      const job = (await claim(worker))!;
      void work(worker, job, services);
      await expect.poll(async () => (await getRun(t.a, job.runId))!.steps[1]!.status).toBe("running");
      void id;
    }
    t.reply = () => ({ status: 200, body: "" });
    await drain();
    expect(await status(read)).toBe("running"); // still theirs
    await admin`update jobs set locked_at = now() - interval '2 minutes' where run_id in (${read}, ${send})`;
    await drain();
    await makeDue(read);
    await drain();
    expect(await status(read)).toBe("succeeded");
    expect(await getRun(t.a, send)).toMatchObject({ status: "failed", error: expect.stringContaining("may or may not") });
    expect(t.calls.filter((c) => c.method === "POST")).toHaveLength(1);
  });

  it("a slow worker that lost its job cannot change the run", async () => {
    let finish: (reply: HttpResponse) => void = () => {};
    t.reply = () => new Promise((resolve) => { finish = resolve; });
    const id = await start(build(http("POST")));
    const slow = work(worker, (await claim(worker))!, services);
    await expect.poll(() => t.calls.length).toBe(1);
    await admin`update jobs set locked_at = now() - interval '2 minutes' where run_id = ${id}`;
    await drain();
    finish({ status: 200, body: "late" });
    await slow;
    expect(await status(id)).toBe("failed");
  });

  it("stops at the time and data limits", async () => {
    await admin`update workspace_execution_policies set max_run_seconds = 1, max_run_memory_mb = 1 where workspace_id = ${t.a.workspaceId}`;
    t.reply = () => new Promise(() => {});
    const slow = await start(build(http("GET")));
    await drain();
    t.reply = () => ({ status: 200, body: "x".repeat(300_000) });
    const big = await start(build(http("GET")));
    await drain();
    await admin`update workspace_execution_policies set max_run_seconds = 300, max_run_memory_mb = 256 where workspace_id = ${t.a.workspaceId}`;
    expect((await getRun(t.a, slow))!.error).toContain("too long");
    expect((await getRun(t.a, big))!.error).toContain("too much data");
  });
});

describe("sharing the worker", () => {
  it("never exceeds a workspace's limit, also with many claims at once, and lets others in", async () => {
    await Promise.all(Array.from({ length: 7 }, () => start(build(http("GET")))));
    const other = await start(build(http("GET")), "live", {}, t.b);
    const jobs = (await Promise.all(Array.from({ length: 10 }, () => claim(worker)))).filter((j) => j !== null);
    expect(jobs.filter((j) => j.workspaceId === t.a.workspaceId)).toHaveLength(5);
    expect(jobs.some((j) => j.runId === other)).toBe(true);
    await Promise.all(jobs.map((j) => work(worker, j, services)));
    await drain();
  });

  it("keeps runs private to their workspace", async () => {
    const id = await start(build(http("GET")));
    expect(await getRun(t.b, id)).toBeNull();
    expect((await listRuns(t.b)).some((r) => r.id === id)).toBe(false);
    expect(await cancelRun(t.b, id)).toBe(false);
    await drain();
    expect(await retryRun(t.b, id)).toBe(false);
  });
});
