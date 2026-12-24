import { revalidatePath } from "next/cache";
import { PermissionError, type Member, type Permission } from "./member";
import type { FormResult } from "./schemas";
import { requirePermission, requireUser } from "./session";

/** Runs a server action for someone allowed to do it, then refreshes what is on screen. */
export async function withPermission(permission: Permission, run: (member: Member) => Promise<FormResult>): Promise<FormResult> {
  await requireUser();
  try {
    const result = await run(await requirePermission(permission));
    if (!result.error && !result.errors) revalidatePath("/", "layout");
    return result;
  } catch (error) {
    if (error instanceof PermissionError) return { error: error.message };
    throw error;
  }
}
