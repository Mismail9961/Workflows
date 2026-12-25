"use client";

import { Button } from "@/components/ui/button";
import type { ChatSummary, ChatView } from "@/lib/builder/store";
import { ChatPanel } from "./chat-panel";
import { PlanPreview } from "./plan-preview";
import { RecentChats } from "./recent-chats";
import { progressOf, RequirementList } from "./requirement-list";
import { useBuilder } from "./use-builder";

export function Builder({ initial, recent, goal }: { initial: ChatView | null; recent: ChatSummary[]; /** Typed before the first message, on the welcome page. */ goal: string }) {
  const state = useBuilder(initial);
  const { chat, stage, busy } = state;
  if (stage === "plan") return <PlanPreview state={state} />;

  const items = chat?.checklist ?? [];
  const review = (
    <div className="space-y-2">
      <Button className="w-full" variant={chat?.ready ? "primary" : "outline"} disabled={!chat?.ready || Boolean(busy)} onClick={state.openPlan}>Review the plan</Button>
      {!chat?.ready && <p className="text-sm text-muted-foreground">You can review the plan once the required answers are there.</p>}
      {chat && <Button className="w-full" variant="ghost" disabled={Boolean(busy)} onClick={state.restart}>Start a new conversation</Button>}
    </div>
  );
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
      {items.length > 0 && (
        <details className="rounded-lg border px-4 py-3 lg:hidden">
          <summary className="min-h-touch cursor-pointer text-sm font-medium leading-[2.75rem]">Checklist: {progressOf(items)}</summary>
          <RequirementList items={items} />
        </details>
      )}
      <section aria-label="Chat" className="flex h-[60dvh] min-h-96 min-w-0 flex-col rounded-lg border px-4 lg:h-[calc(100dvh-14rem)]">
        <ChatPanel state={state} goal={initial ? "" : goal} />
      </section>
      <aside aria-label="Checklist" className="space-y-4">
        <div className="hidden rounded-lg border p-4 lg:block"><RequirementList items={items} /></div>
        {review}
        {!chat && <RecentChats chats={recent} />}
      </aside>
    </div>
  );
}
