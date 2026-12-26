import postgres from "postgres";
import { afterAll, beforeAll, beforeEach } from "vitest";
import { admin } from "../accounts/helpers";
import { createTenant } from "../isolation/fixtures";
import { testUrl } from "../isolation/urls";
import { loadMember, type Member } from "@/lib/auth/member";
import { createAutomation } from "@/lib/automations/store";
import { db } from "@/lib/db/sql";
import { startTest } from "@/lib/runs/start";
import { getRun } from "@/lib/runs/store";
import { addNode, changeNode, emptyGraph } from "@/lib/workflow/edit";
import type { Graph } from "@/lib/workflow/graph";
import type { HttpRequest, HttpResponse } from "@/lib/workflow/node";
import { claim, work } from "@/worker/queue";
import type { Services } from "@/worker/services";

export const worker = postgres(testUrl("WORKER_DATABASE_URL"), { max: 12, onnotice: () => {} });
/** Two workspaces, the web requests made so far, and how the pretend web service answers. */
export const t = {} as {
  a: Member; b: Member; calls: HttpRequest[];
  reply: (request: HttpRequest) => Promise<HttpResponse> | HttpResponse;
};
export const services: Services = (data) => ({
  context: { data, http: async (r) => { t.calls.push(r); return t.reply(r); }, ai: async () => "hi", authHeaders: async () => ({}) }, costMicros: () => 0,
});
/** Lets the worker do everything that is due now. */
export async function drain() {
  for (let job = await claim(worker); job; job = await claim(worker)) await work(worker, job, services);
}
export const makeDue = (id: string) => admin`with s as (update execution_steps set resume_at = now() where run_id = ${id} and resume_at is not null) update jobs set run_at = now() where run_id = ${id}`;

type Step = [type: string, config: Record<string, unknown>, after?: string];
export function build(...steps: Step[]): Graph {
  return steps.reduce((g, [type, config, after]) => {
    const added = addNode(g, type, after);
    return changeNode(added.graph, added.id, { config });
  }, emptyGraph("Test"));
}
export async function start(graph: Graph, mode: "mock" | "live" = "live", payload = {}, member = t.a) {
  const workflowId = await createAutomation(member, "Test", graph);
  const started = await startTest(member, { workflowId, mode, payload });
  if ("error" in started) throw new Error(started.error);
  return started.runId;
}
export const http = (method: string, url = "https://api.example.com/x"): Step => ["http.request", { method, url, headers: {}, body: "", connectionId: "" }];
export const status = async (id: string) => (await getRun(t.a, id))!.status;
export const labels = async (id: string) => Object.fromEntries((await getRun(t.a, id))!.steps.map((s) => [s.nodeId, s.status]));

beforeAll(async () => {
  const [x, y] = [await createTenant(admin, "run-a"), await createTenant(admin, "run-b")];
  t.a = (await loadMember(x.userId, x.workspaceId))!;
  t.b = (await loadMember(y.userId, y.workspaceId))!;
  await admin`update jobs set status = 'done'`; // rows from the fixtures
});
beforeEach(() => { t.calls = []; t.reply = () => ({ status: 200, body: { ok: true } }); });
afterAll(() => Promise.all([admin.end(), worker.end(), db().end()]));
