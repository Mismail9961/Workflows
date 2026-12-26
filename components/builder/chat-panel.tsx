"use client";

import { Send } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { ChatBubble } from "@/components/platform/chat-bubble";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { BuilderState } from "./use-builder";

const EXAMPLES = [
  "Every weekday at 9, ask AI for a short team greeting and post it in Slack.",
  "When someone fills in my contact form, draft a reply with AI and let me approve it before it is emailed.",
  "When my shop sends a new order, add it to a Google Sheet.",
];

export function ChatPanel({ state: { chat, sending, busy, error, send, answerAgain }, goal }: { state: BuilderState; goal: string }) {
  const [text, setText] = useState(goal);
  const log = useRef<HTMLDivElement>(null);
  const messages = chat?.messages ?? [];
  const waiting = busy === "message";
  useEffect(() => { log.current?.scrollTo({ top: log.current.scrollHeight }); }, [messages.length, waiting, error]);

  async function submit(event?: FormEvent) {
    event?.preventDefault();
    const message = text.trim();
    if (!message || busy) return;
    setText("");
    if (!(await send(message))) setText((now) => now || message);
  }
  function onKeyDown(event: KeyboardEvent) {
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault();
    void submit();
  }
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div ref={log} role="log" aria-label="Conversation" tabIndex={0} className="flex-1 space-y-4 overflow-y-auto whitespace-pre-wrap break-words py-4">
        {messages.length === 0 && !sending && (
          <div className="space-y-3">
            <p className="text-sm font-medium">What would you like to automate?</p>
            <p className="text-sm text-muted-foreground">Describe it in your own words, or start from an example.</p>
            <ul className="space-y-2">
              {EXAMPLES.map((e) => <li key={e}><button type="button" onClick={() => setText(e)} className="min-h-touch w-full rounded-lg border px-4 py-2.5 text-left text-sm hover:bg-surface">{e}</button></li>)}
            </ul>
          </div>
        )}
        {messages.map((m, i) => <ChatBubble key={i} from={m.role}>{m.content}</ChatBubble>)}
        {sending && <ChatBubble from="user">{sending}</ChatBubble>}
        {waiting && <ChatBubble from="assistant" pending>Thinking…</ChatBubble>}
        {!waiting && (error || chat?.unanswered) && (
          <div role="alert" className="flex flex-wrap items-center gap-3 rounded-lg border px-4 py-3 text-sm">
            <p className="flex-1 text-danger">{error ?? "Your last message has no answer yet."}</p>
            {chat?.unanswered && <Button size="sm" variant="outline" onClick={answerAgain}>Try again</Button>}
          </div>
        )}
      </div>
      <form onSubmit={submit} className="space-y-2 border-t py-4">
        <div className="flex items-end gap-2">
          <Textarea value={text} onChange={(e) => setText(e.target.value)} onKeyDown={onKeyDown} maxLength={4000} aria-label="Your message" aria-describedby="ai-note"
            placeholder={messages.length ? "Type your answer" : "Describe your automation"} className="max-h-40 min-h-11 flex-1 resize-none [field-sizing:content]" rows={1} />
          <Button type="submit" size="icon" aria-label="Send" disabled={!text.trim() || Boolean(busy)}><Send /></Button>
        </div>
        <p id="ai-note" className="text-xs text-muted-foreground">Your messages go to Google’s AI, which may use them to improve its products. Leave out passwords and private details.</p>
      </form>
    </div>
  );
}
