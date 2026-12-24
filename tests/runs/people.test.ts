import { describe, expect, it } from "vitest";
import { archiveAutomation } from "@/lib/automations/store";
import { decide, getApproval, listApprovals } from "@/lib/runs/approvals";
import { cancelRun, getRun } from "@/lib/runs/store";
import type { HttpResponse } from "@/lib/workflow/node";
import { claim, work } from "@/worker/queue";
import { build, drain, http, labels, makeDue, services, start, status, t, worker } from "./helpers";

describe("people deciding", () => {
  const graph = () => build(["approval", { message: "Send to {{email}}?", expiresInHours: 1 }], http("POST"));
  async function ask() {
    const id = await start(graph(), "live", { email: "sam@example.com", password: "hunter22" });
    await drain();
    return { id, approval: (await listApprovals(t.a)).at(-1)! };
  }

  it("continues once approved, and only once", async () => {
    const { id, approval } = await ask();
    expect(approval.question).toBe("Send to sam@example.com?");
    const view = (await getApproval(t.a, approval.id))!;
    expect(view.willDo[0]).toContain("real POST request");
    expect(view.data).not.toContain("hunter22");
    expect(await decide(t.b, approval.id, true, "")).toBe(false);
    const answers = await Promise.all([decide(t.a, approval.id, true, ""), decide(t.a, approval.id, true, "")]);
    expect(answers.filter(Boolean)).toHaveLength(1);
    await drain();
    expect(await status(id)).toBe("succeeded");
    expect(t.calls).toHaveLength(1);
  });

  it("ends when rejected or not answered in time", async () => {
    const no = await ask();
    expect(await decide(t.a, no.approval.id, false, "Wrong person")).toBe(true);
    const late = await ask();
    await makeDue(late.id);
    await drain();
    expect([await status(no.id), await status(late.id)]).toEqual(["cancelled", "cancelled"]);
    expect((await getApproval(t.a, no.approval.id))!.outcome).toContain("Wrong person");
    expect(await decide(t.a, late.approval.id, true, "")).toBe(false);
    expect(t.calls).toHaveLength(0);
  });

  it("cancelling stops later steps and records what did finish", async () => {
    let finish: (reply: HttpResponse) => void = () => {};
    t.reply = () => new Promise((resolve) => { finish = resolve; });
    const id = await start(build(http("POST"), http("POST")));
    const running = work(worker, (await claim(worker))!, services);
    await expect.poll(() => t.calls.length).toBe(1);
    expect(await cancelRun(t.a, id)).toBe(true);
    finish({ status: 200, body: "" });
    await running;
    await drain();
    expect(await status(id)).toBe("cancelled");
    expect(await labels(id)).toEqual({ "step-1": "succeeded", "step-2": "succeeded", "step-3": "pending" });
    expect(t.calls).toHaveLength(1);
  });
});

it("deleting an automation stops its runs", async () => {
  const id = await start(build(["logic.delay", { amount: 2, unit: "days" }], http("POST")));
  await drain();
  await archiveAutomation(t.a, (await getRun(t.a, id))!.workflowId);
  await makeDue(id);
  await drain();
  expect(await status(id)).toBe("cancelled");
  expect(t.calls).toHaveLength(0);
});
