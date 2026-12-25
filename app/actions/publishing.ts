"use server";

import { redirect } from "next/navigation";
import { withPermission } from "@/lib/auth/action";
import { idSchema, type FormResult } from "@/lib/auth/schemas";
import { newWebhookAddress, pause, publish, resume, rollback } from "@/lib/publishing/publish";
import { runNow } from "@/lib/publishing/store";

const GONE = { error: "This has already changed. Reload the page to see how it stands." };
const isId = (id: string) => idSchema.safeParse(id).success;

export async function publishAutomation(id: string, revision: number): Promise<FormResult> {
  return withPermission("workflow.publish", async (member) => {
    if (!isId(id) || !Number.isInteger(revision)) return GONE;
    const result = await publish(member, id, revision);
    return "error" in result ? result : { notice: result.stopped ? `Version ${result.version} is saved, but the budget is used up` : `Version ${result.version} is live` };
  });
}

export async function goBackToVersion(id: string, versionId: string): Promise<FormResult> {
  return withPermission("workflow.rollback", async (member) => {
    if (!isId(id) || !isId(versionId)) return GONE;
    const result = await rollback(member, id, versionId);
    return "error" in result ? result : { notice: result.stopped ? `Version ${result.version} is chosen, but the budget is used up` : `Version ${result.version} is live again` };
  });
}

export async function pauseAutomation(id: string): Promise<FormResult> {
  return withPermission("run.pause", async (member) => (isId(id) && (await pause(member, id)) ? { notice: "Paused" } : GONE));
}

export async function resumeAutomation(id: string): Promise<FormResult> {
  return withPermission("run.resume", async (member) => (isId(id) ? ((await resume(member, id)) ?? { notice: "Live again" }) : GONE));
}

export async function replaceWebhookAddress(id: string): Promise<FormResult> {
  return withPermission("workflow.publish", async (member) => (isId(id) && (await newWebhookAddress(member, id)) ? { notice: "New address made" } : GONE));
}

export async function runAutomation(id: string): Promise<FormResult> {
  let runId = "";
  const result = await withPermission("run.execute", async (member) => {
    const started = isId(id) ? await runNow(member, id) : GONE;
    if ("error" in started) return started;
    runId = started.runId;
    return {};
  });
  if (result.error) return result;
  redirect(`/runs/${runId}`);
}
