import type { Member } from "@/lib/auth/member";
import { dbAs } from "@/lib/db/sql";
import { StepError } from "@/lib/workflow/node";
import { BudgetStop, pauseForBudget } from "./budget";

/** For runs started by a person: explains why one was refused, and pauses when the budget is the reason. */
export async function refusal(member: Member, error: unknown): Promise<{ error: string }> {
  if (!(error instanceof StepError)) throw error;
  if (error instanceof BudgetStop) await dbAs(member, (tx) => pauseForBudget(tx, error.scope));
  return { error: error.message };
}
