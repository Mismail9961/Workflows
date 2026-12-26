"use server";

import { z } from "zod";
import { withPermission } from "@/lib/auth/action";
import { idSchema, type FormResult } from "@/lib/auth/schemas";
import { addCredit, resumeBudget, setLimit } from "@/lib/budget/manage";

const dollars = z.string().trim().regex(/^\d{1,6}(\.\d{1,2})?$/).transform((v) => Math.round(Number(v) * 1_000_000)).refine((v) => v > 0);
const BAD_AMOUNT = { error: "Enter an amount between 0.01 and 999999, like 25 or 25.50." };
const GONE = { error: "This automation was deleted." };
const badId = (id?: string) => id !== undefined && !idSchema.safeParse(id).success;

export async function saveLimit(amount: string, workflowId?: string): Promise<FormResult> {
  return withPermission("billing.manage", async (member) => {
    const micros = dollars.safeParse(amount);
    if (!micros.success) return BAD_AMOUNT;
    return badId(workflowId) ? GONE : ((await setLimit(member, micros.data, workflowId)) ?? { notice: "Limit saved" });
  });
}

export async function topUp(amount: string): Promise<FormResult> {
  return withPermission("billing.manage", async (member) => {
    const micros = dollars.safeParse(amount);
    return micros.success ? ((await addCredit(member, micros.data)) ?? { notice: "Credit added (preview)" }) : BAD_AMOUNT;
  });
}

export async function resumeAfterBudget(workflowId?: string): Promise<FormResult> {
  return withPermission("billing.manage", async (member) => (badId(workflowId) ? GONE : ((await resumeBudget(member, workflowId)) ?? { notice: "Resumed" })));
}
