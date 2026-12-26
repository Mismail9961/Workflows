"use server";

import { withPermission } from "@/lib/auth/action";
import { idSchema, type FormResult } from "@/lib/auth/schemas";
import { applyFix, dismissFix, suggestFix } from "@/lib/fixes/store";

const GONE = { error: "This suggestion no longer exists." };
const areIds = (...ids: string[]) => ids.every((id) => idSchema.safeParse(id).success);

export async function askForFixAction(runId: string): Promise<FormResult> {
  return withPermission("workflow.edit", async (member) => (areIds(runId) ? ((await suggestFix(member, runId)) ?? { notice: "The AI looked at the problem" }) : GONE));
}

export async function applyFixAction(runId: string, fixId: string): Promise<FormResult> {
  return withPermission("workflow.edit", async (member) => (areIds(runId, fixId) ? ((await applyFix(member, runId, fixId)) ?? { notice: "The draft is changed" }) : GONE));
}

export async function dismissFixAction(fixId: string): Promise<FormResult> {
  return withPermission("workflow.edit", async (member) => {
    if (!areIds(fixId)) return GONE;
    await dismissFix(member, fixId);
    return { notice: "Suggestion dismissed" };
  });
}
