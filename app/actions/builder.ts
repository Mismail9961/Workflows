"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { AiError } from "@/lib/ai/types";
import { withPermission } from "@/lib/auth/action";
import { PermissionError } from "@/lib/auth/member";
import { idSchema, type FormResult } from "@/lib/auth/schemas";
import { requirePermission } from "@/lib/auth/session";
import { build, getChat, makePlan, MAX_LENGTH, sendMessage, startChat, type ChatView } from "@/lib/builder/store";
import { isTimezone } from "@/lib/workflow/graph";

/** `chat` is also there after most errors, so nothing typed is lost. */
export type ChatResult = { chat?: ChatView; error?: string };
const textSchema = z.string().trim().min(1).max(MAX_LENGTH);
const TOO_LONG = `Write between 1 and ${MAX_LENGTH} characters.`;

/** Sends a message. No id starts a new conversation; no text asks the AI to answer the last message again. */
export async function sendChatMessage(id: string | null, text: string | null, timezone: string): Promise<ChatResult> {
  const member = await requirePermission("workflow.create").catch(toError);
  if ("error" in member) return member;
  if ((id && !idSchema.safeParse(id).success) || (!id && !text)) return { error: "This conversation no longer exists." };
  const message = text === null ? null : textSchema.safeParse(text).data;
  if (message === undefined) return { error: TOO_LONG };
  const chatId = id ?? (await startChat(member, typeof timezone === "string" && isTimezone(timezone) ? timezone : "UTC"));
  try {
    return { chat: await sendMessage(member, chatId, message) };
  } catch (error) {
    return { ...toError(error), chat: (await getChat(member, chatId)) ?? undefined };
  }
}

export async function planChat(id: string, correction: string | null): Promise<ChatResult> {
  const member = await requirePermission("workflow.create").catch(toError);
  if ("error" in member) return member;
  const text = correction === null ? null : textSchema.safeParse(correction).data;
  if (text === undefined || !idSchema.safeParse(id).success) return { error: TOO_LONG };
  try {
    return { chat: await makePlan(member, id, text) };
  } catch (error) {
    return toError(error);
  }
}

export async function buildChat(id: string): Promise<FormResult> {
  let workflowId = "";
  const result = await withPermission("workflow.create", async (member) => {
    if (!idSchema.safeParse(id).success) return { error: "This conversation no longer exists." };
    try {
      workflowId = await build(member, id);
      return {};
    } catch (error) {
      return toError(error);
    }
  });
  if (result.error) return result;
  redirect(`/editor/${workflowId}`);
}

function toError(error: unknown): { error: string } {
  if (error instanceof AiError || error instanceof PermissionError) return { error: error.message };
  throw error;
}
