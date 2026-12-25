"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { withPermission } from "@/lib/auth/action";
import { fieldErrors, idSchema, type FormResult } from "@/lib/auth/schemas";
import { checkKey, keySchema } from "@/lib/connections/api-key";
import { isOAuthProvider } from "@/lib/connections/providers";
import { startSignIn } from "@/lib/connections/sign-in";
import { revokeConnection, saveKeyConnection } from "@/lib/connections/store";
import { testConnection } from "@/lib/connections/test";
import { ConnectionError } from "@/lib/connections/types";

const GONE = { error: "This account was removed." };

/** Sends the person to Google or Slack to give permission. */
export async function connectAccount(provider: string, connectionId?: string): Promise<FormResult> {
  let url = "";
  const result = await withPermission("secret.connect", async (member) => {
    if (!isOAuthProvider(provider) || (connectionId && !idSchema.safeParse(connectionId).success)) return GONE;
    try {
      url = await startSignIn(member, provider, connectionId ?? null);
      return {};
    } catch (error) {
      if (error instanceof ConnectionError) return { error: error.message };
      throw error;
    }
  });
  if (result.error) return result;
  redirect(url);
}

/** Tests the key first, so one that does not work is never saved. */
export async function connectKey(data: FormData, connectionId?: string): Promise<FormResult> {
  let id: string | false = false;
  const result = await withPermission("secret.connect", async (member) => {
    if (connectionId && !idSchema.safeParse(connectionId).success) return GONE;
    const parsed = keySchema.safeParse(Object.fromEntries(data));
    if (!parsed.success) return fieldErrors(parsed.error);
    try {
      await checkKey(parsed.data.settings, parsed.data.key);
    } catch (error) {
      if (error instanceof ConnectionError) return { errors: { [error.reconnect ? "key" : "url"]: error.message } };
      throw error;
    }
    id = await saveKeyConnection(member, { ...parsed.data, id: connectionId });
    return id ? {} : GONE;
  });
  if (result.error || result.errors) return result;
  redirect(`/connections/${id}?connected=1`);
}

export async function testAccount(id: string): Promise<FormResult> {
  return withPermission("secret.connect", async (member) => {
    revalidatePath("/connections", "layout"); // a failed test can change the status too
    const problem = idSchema.safeParse(id).success ? await testConnection(member, id) : GONE.error;
    return problem ? { error: problem } : { notice: "Test passed" };
  });
}

export async function removeAccount(id: string): Promise<FormResult> {
  let told = true;
  const result = await withPermission("secret.revoke", async (member) => {
    const removed = idSchema.safeParse(id).success ? await revokeConnection(member, id) : null;
    if (!removed) return GONE;
    told = removed.told;
    return {};
  });
  if (result.error) return result;
  redirect(`/connections?removed=${told ? "1" : "here"}`);
}
