"use server";

import { z } from "zod";
import { ALERT_KINDS } from "@/lib/alerts/kinds";
import { markRead, savePreference } from "@/lib/alerts/store";
import { withPermission } from "@/lib/auth/action";
import { idSchema, type FormResult } from "@/lib/auth/schemas";

const preferenceSchema = z.strictObject({ kind: z.enum(ALERT_KINDS), inApp: z.boolean(), email: z.boolean() });

/** One alert, or all of them. */
export async function readAlerts(id?: string): Promise<FormResult> {
  return withPermission("workflow.view", async (member) => {
    if (id !== undefined && !idSchema.safeParse(id).success) return { error: "This alert no longer exists." };
    await markRead(member, id);
    return {};
  });
}

export async function setPreference(input: z.infer<typeof preferenceSchema>): Promise<FormResult> {
  return withPermission("workflow.view", async (member) => {
    const parsed = preferenceSchema.safeParse(input);
    if (!parsed.success) return { error: "That setting does not exist." };
    await savePreference(member, parsed.data);
    return { notice: "Saved" };
  });
}
