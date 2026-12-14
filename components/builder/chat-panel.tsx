"use client";

import { Send } from "lucide-react";
import { useState, type FormEvent } from "react";
import { ChatBubble } from "@/components/platform/chat-bubble";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { MESSAGES } from "./sample-data";

/** TODO(step 7): send to the AI builder. For now your message is added and nothing else happens. */
export function ChatPanel() {
  const [extra, setExtra] = useState<string[]>([]);
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const text = String(new FormData(form).get("message") ?? "").trim();
    if (!text) return;
    setExtra((e) => [...e, text]);
    form.reset();
  }
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div role="log" aria-label="Conversation" className="flex-1 space-y-4 overflow-y-auto py-4">
        {MESSAGES.map((m, i) => <ChatBubble key={i} from={m.from}>{m.text}</ChatBubble>)}
        {extra.map((t, i) => <ChatBubble key={`x${i}`} from="user">{t}</ChatBubble>)}
        <Card className="max-w-md space-y-3 p-4">
          <p className="text-sm font-medium">Connect Slack to continue</p>
          <p className="text-sm text-muted-foreground">We need permission to post in your channel. You can disconnect any time.</p>
          <Button variant="outline" size="sm">Connect Slack</Button>
        </Card>
      </div>
      <form onSubmit={onSubmit} className="flex items-end gap-2 border-t pt-4">
        <Textarea name="message" aria-label="Your message" placeholder="Type your answer" className="min-h-11 flex-1 resize-none" rows={1} />
        <Button type="submit" size="icon" aria-label="Send"><Send /></Button>
      </form>
    </div>
  );
}
