"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { BuildProgress } from "./build-progress";
import { ChatPanel } from "./chat-panel";
import { PlanPreview } from "./plan-preview";
import { RequirementList } from "./requirement-list";

type Stage = "chat" | "plan" | "building" | "done";

export function Builder() {
  const [stage, setStage] = useState<Stage>("chat");

  if (stage === "plan") return <PlanPreview onBack={() => setStage("chat")} onConfirm={() => { setStage("building"); setTimeout(() => setStage("done"), 1800); }} />;
  if (stage === "building" || stage === "done") return <BuildProgress finished={stage === "done"} />;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
      <details className="rounded-lg border px-4 py-3 lg:hidden">
        <summary className="min-h-touch cursor-pointer text-sm font-medium leading-[2.75rem]">Checklist: 3 of 4 required answers</summary>
        <RequirementList />
      </details>
      <section aria-label="Chat" className="flex h-[60dvh] min-h-96 flex-col rounded-lg border px-4 lg:h-[calc(100dvh-14rem)]">
        <ChatPanel />
      </section>
      <aside className="hidden space-y-4 lg:block">
        <div className="rounded-lg border p-4"><RequirementList /></div>
        <Button variant="outline" className="w-full" onClick={() => setStage("plan")}>Review the plan</Button>
      </aside>
      <Button className="lg:hidden" variant="outline" onClick={() => setStage("plan")}>Review the plan</Button>
    </div>
  );
}
