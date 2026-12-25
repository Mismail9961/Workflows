"use server";

import { z } from "zod";
import { withPermission } from "@/lib/auth/action";
import { PermissionError } from "@/lib/auth/member";
import { idSchema, type FormResult } from "@/lib/auth/schemas";
import { requirePermission } from "@/lib/auth/session";
import { refusal } from "@/lib/budget/stop";
import { decide } from "@/lib/runs/approvals";
import { startTest, type Started, type TestRequest } from "@/lib/runs/start";
import { cancelRun, retryRun } from "@/lib/runs/store";

const MOVED_ON = "This has already changed. Reload the page to see how it stands.";
const requestSchema = z.strictObject({
  workflowId: idSchema, mode: z.enum(["mock", "live"]), nodeId: z.string().max(64).optional(),
  payload: z.record(z.string(), z.unknown()).refine((p) => JSON.stringify(p).length <= 100_000),
});

export async function startTestRun(request: TestRequest): Promise<Started> {
  try {
    const member = await requirePermission("workflow.test");
    const parsed = requestSchema.safeParse(request);
    return parsed.success ? await startTest(member, parsed.data) : { error: "The sample data must be a JSON object of at most 100,000 characters." };
  } catch (error) {
    if (error instanceof PermissionError) return { error: error.message };
    throw error;
  }
}

export async function cancelRunAction(id: string): Promise<FormResult> {
  return withPermission("run.cancel", async (member) =>
    idSchema.safeParse(id).success && (await cancelRun(member, id)) ? { notice: "Run cancelled" } : { error: MOVED_ON });
}

export async function retryRunAction(id: string): Promise<FormResult> {
  return withPermission("run.execute", async (member) => {
    try {
      return idSchema.safeParse(id).success && (await retryRun(member, id)) ? { notice: "Retry started" } : { error: MOVED_ON };
    } catch (error) {
      return refusal(member, error);
    }
  });
}

export async function answerApproval(id: string, approved: boolean, comment: string): Promise<FormResult> {
  return withPermission("approval.review", async (member) => {
    const input = z.object({ id: idSchema, approved: z.boolean(), comment: z.string().trim().max(1000) }).safeParse({ id, approved, comment });
    if (!input.success) return { error: "Use at most 1000 characters." };
    const done = await decide(member, id, input.data.approved, input.data.comment);
    return done ? { notice: approved ? "Approved. The run continues." : "Rejected. The run stopped." } : { error: MOVED_ON };
  });
}
