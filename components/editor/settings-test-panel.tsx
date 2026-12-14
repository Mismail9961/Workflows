"use client";

import { TriangleAlert } from "lucide-react";
import { useState } from "react";
import { ModeLabel } from "@/components/platform/mode-label";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Modal, ModalClose, ModalContent } from "@/components/ui/modal";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { EditorNode, Mode } from "./editor-data";
import { TestResults } from "./test-results";

type Props = { node: EditorNode; onTested: (mode: Mode) => void; tested: Mode | null };

/** Settings and test for one step. Live tests always ask first because they use real accounts. */
export function SettingsTestPanel({ node, onTested, tested }: Props) {
  const [mode, setMode] = useState<Mode>("mock");
  const [running, setRunning] = useState(false);
  const [confirm, setConfirm] = useState(false);

  function run(m: Mode) {
    setRunning(true);
    setTimeout(() => { setRunning(false); onTested(m); }, 700);
  }

  return (
    <section aria-label={`${node.title} settings`} className="flex h-full min-h-0 flex-col">
      <header className="border-b p-4 pr-14"><h2 className="text-lg font-medium">{node.title}</h2><p className="text-sm text-muted-foreground">{node.subtitle}</p></header>
      <Tabs defaultValue="settings" className="flex min-h-0 flex-1 flex-col">
        <TabsList className="px-2"><TabsTrigger value="settings">Settings</TabsTrigger><TabsTrigger value="test">Test</TabsTrigger></TabsList>
        <TabsContent value="settings" className="space-y-4 overflow-y-auto p-4">
          <FormField label="Name"><Input defaultValue={node.title} /></FormField>
          <FormField label="Details" hint="TODO(step 5): each step type has its own form."><Input defaultValue={node.subtitle} /></FormField>
        </TabsContent>
        <TabsContent value="test" className="space-y-4 overflow-y-auto p-4">
          <div className="flex items-center gap-2" role="group" aria-label="Test type">
            {(["mock", "live"] as const).map((m) => <Button key={m} variant={mode === m ? "primary" : "outline"} size="sm" aria-pressed={mode === m} onClick={() => setMode(m)}>{m === "mock" ? "Mock" : "Live"}</Button>)}
          </div>
          {mode === "live" && (
            <p role="note" className="flex gap-2 rounded-md border border-warning/40 p-3 text-sm"><TriangleAlert className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden />Live tests use your real accounts. Emails and Slack messages will be sent.</p>
          )}
          <Button className="w-full" loading={running} onClick={() => (mode === "live" ? setConfirm(true) : run("mock"))}>
            {mode === "live" ? "Run live test" : "Run mock test"}
          </Button>
          {tested ? <TestResults mode={tested} /> : <p className="text-sm text-muted-foreground">No test yet. Run one to see what each step does.</p>}
        </TabsContent>
      </Tabs>
      <Modal open={confirm} onOpenChange={setConfirm}>
        <ModalContent
          title="Run a live test?"
          description="This sends a real email to me@company.com and posts to #ops on Slack."
          footer={<><ModalClose asChild><Button variant="outline">Cancel</Button></ModalClose><ModalClose asChild><Button onClick={() => run("live")}>Run live test</Button></ModalClose></>}
        ><ModeLabel mode="live" /></ModalContent>
      </Modal>
    </section>
  );
}
