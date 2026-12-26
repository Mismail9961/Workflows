"use client";

import { useState } from "react";
import { buildChat, planChat, sendChatMessage, type ChatResult } from "@/app/actions/builder";
import { useAction } from "@/components/ui/use-action";
import type { ChatView } from "@/lib/builder/store";

const OFFLINE = "We could not reach the server. Check your connection and try again.";

/** Everything the builder page can do. One thing at a time, because each needs the answer before it. */
export function useBuilder(initial: ChatView | null) {
  const [chat, setChat] = useState(initial);
  const [stage, setStage] = useState<"chat" | "plan">("chat");
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState<"message" | "plan">();
  /** Shown at once, before the server has it. */
  const [sending, setSending] = useState<string>();
  const { pending: building, run } = useAction();

  async function ask(kind: "message" | "plan", action: () => Promise<ChatResult>): Promise<ChatResult> {
    setBusy(kind);
    setError(undefined);
    const result = await action().catch((): ChatResult => ({ error: OFFLINE }));
    if (result.chat) {
      setChat(result.chat);
      window.history.replaceState(null, "", `/create?chat=${result.chat.id}`); // so a reload comes back here
    }
    setError(result.error);
    setSending(undefined);
    setBusy(undefined);
    return result;
  }

  return {
    chat, stage, error, sending, busy: building ? ("build" as const) : busy,
    /** False when the message did not reach us, so it can stay in the box. */
    send: async (text: string) => {
      setSending(text);
      const { chat: saved } = await ask("message", () => sendChatMessage(chat?.id ?? null, text, Intl.DateTimeFormat().resolvedOptions().timeZone));
      return Boolean(saved && saved.messages.length > (chat?.messages.length ?? 0));
    },
    answerAgain: () => chat && ask("message", () => sendChatMessage(chat.id, null, "")),
    openPlan: async () => {
      if (!chat) return;
      setStage("plan");
      if (!chat.plan) await ask("plan", () => planChat(chat.id, null));
    },
    correct: async (text: string) => Boolean(chat && !(await ask("plan", () => planChat(chat.id, text))).error),
    build: () => {
      setError(undefined);
      if (chat) run(() => buildChat(chat.id), (r) => setError(r.error));
    },
    backToChat: () => { setStage("chat"); setError(undefined); },
    restart: () => { setChat(null); setStage("chat"); setError(undefined); window.history.replaceState(null, "", "/create"); },
  };
}
export type BuilderState = ReturnType<typeof useBuilder>;
