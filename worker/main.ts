import { setTimeout as sleep } from "node:timers/promises";
import postgres from "postgres";
import { loadEnv } from "@/lib/db/env";
import { requireEnv } from "@/lib/env";
import { cleanUp } from "./cleanup";
import { sendAlerts } from "./emails";
import { claim, work } from "./queue";
import { liveServices } from "./services";
import { startDue } from "./triggers";

// The shared worker: a separate process that carries out runs from every workspace. Start more for more capacity.
loadEnv();
const MAX_RUNS = Number(process.env.WORKER_CONCURRENCY ?? 10);
const sql = postgres(requireEnv("WORKER_DATABASE_URL"), { max: MAX_RUNS + 2, onnotice: () => {} });
const active = new Set<Promise<void>>();
let stopping = false;
for (const signal of ["SIGINT", "SIGTERM"] as const) process.on(signal, () => { stopping = true; });
const problem = (error: unknown) => console.error("Worker problem:", error instanceof Error ? error.message : error);

console.log(`Worker started, up to ${MAX_RUNS} runs at once.`);
async function watchTriggers() {
  while (!stopping) {
    await startDue(sql).catch(problem);
    await sendAlerts(sql).catch(problem);
    await cleanUp(sql).catch(problem);
    await sleep(1000);
  }
}
const triggers = watchTriggers();
while (!stopping) {
  try {
    const job = active.size < MAX_RUNS ? await claim(sql) : null;
    if (job) {
      const task: Promise<void> = work(sql, job, liveServices, () => stopping).catch(problem).finally(() => active.delete(task));
      active.add(task);
      continue;
    }
    await sleep(1000);
  } catch (error) {
    problem(error);
    await sleep(5000); // the database may be restarting
  }
}
await Promise.all([triggers, ...active]); // finish the current steps; other workers take over the rest
await sql.end();
console.log("Worker stopped.");
