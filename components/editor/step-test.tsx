"use client";

import { useEffect, useState } from "react";
import { ModeLabel } from "@/components/platform/mode-label";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Modal, ModalClose, ModalContent } from "@/components/ui/modal";
import { Textarea } from "@/components/ui/textarea";
import { portsOf } from "@/lib/workflow/edit";
import type { Graph, GraphNode } from "@/lib/workflow/graph";
import { StepError, type Data } from "@/lib/workflow/node";
import { findNode, isTrigger } from "@/lib/workflow/registry";
import { runStep } from "@/lib/workflow/run-step";
import { mockContext, sampleInput } from "@/lib/workflow/sample";
import { parseSample } from "./sample-json";
import type { TestRun } from "./use-test-run";

type Result = { mode: "mock" | "live"; title: string; output?: string; path?: string; error?: string };
type StepTestProps = { graph: Graph; node: GraphNode; test: TestRun; onTested: (ok: boolean) => void };

/** Tests one step: mock in the browser, live on the worker after a warning. */
export function StepTest({ graph, node, test, onTested }: StepTestProps) {
  const [sample, setSample] = useState("{}");
  const [edited, setEdited] = useState<string>();
  const [mock, setMock] = useState<Result>();
  const [asking, setAsking] = useState(false);
  const [starting, setStarting] = useState(false);
  const text = edited ?? sample;
  const effect = findNode(node.type, node.typeVersion)?.sideEffect(node.config);

  useEffect(() => {
    let current = true;
    void sampleInput(graph, node.id).then((data) => { if (current) setSample(JSON.stringify(data, null, 2)); });
    return () => { current = false; };
  }, [graph, node.id]);

  const live = test.current?.nodeId === node.id ? test.current : undefined;
  const step = live?.view?.steps.find((s) => s.nodeId === node.id);
  const result: Result | undefined = mock ?? (live && {
    mode: "live", title: live.view?.status === "succeeded" ? "It worked" : test.active ? (live.view?.label ?? "Starting") : "It did not work",
    output: step?.output, error: live.view?.error,
  });

  function readSample(mode: Result["mode"]): Data | null {
    const parsed = parseSample(text);
    if ("data" in parsed) return parsed.data;
    setMock({ mode, title: "It did not work", error: parsed.error });
    return null;
  }
  async function runMock() {
    const data = readSample("mock");
    if (!data) return;
    try {
      const done = await runStep(node, "mock", mockContext(data));
      if (done.kind !== "done") throw new StepError("This step did not finish.");
      const ports = portsOf(node);
      setMock({ mode: "mock", title: "It worked", output: JSON.stringify(done.output, null, 2), path: ports.length > 1 ? ports.find((p) => p.id === done.port)?.label : undefined });
      onTested(true);
    } catch (error) {
      setMock({ mode: "mock", title: "It did not work", error: error instanceof StepError ? error.message : "The test could not run." });
      onTested(false);
    }
  }
  async function runLive() {
    const data = readSample("live");
    if (!data) return setAsking(false);
    setStarting(true);
    const problem = await test.start("live", data, node.id);
    setStarting(false);
    setAsking(false);
    setMock(problem ? { mode: "live", title: "It did not start", error: problem } : undefined);
  }

  return (
    <div className="space-y-4">
      <FormField label="Sample data" hint="An example of what this step gets from earlier steps. You can change it.">
        <Textarea value={text} onChange={(e) => setEdited(e.target.value)} spellCheck={false} className="min-h-40 font-mono text-xs md:text-xs" />
      </FormField>
      <div className="flex flex-wrap gap-2">
        <Button className="flex-1" onClick={() => void runMock()}>Run mock test</Button>
        {!isTrigger(node.type) && <Button variant="outline" disabled={!!live && test.active} onClick={() => setAsking(true)}>Run live test</Button>}
        {edited !== undefined && <Button variant="ghost" onClick={() => setEdited(undefined)}>Reset data</Button>}
      </div>
      {result && (
        <div role="status" className="space-y-2">
          <div className="flex items-center justify-between"><h3 className="text-sm font-medium">{result.title}</h3><ModeLabel mode={result.mode} /></div>
          {result.error && <p className="text-sm text-danger">{result.error}</p>}
          {result.path ? <p className="text-sm">Takes the path “{result.path}”.</p>
            : result.output && <pre className="max-h-80 overflow-auto rounded-md border bg-surface p-3 text-xs">{result.output}</pre>}
        </div>
      )}
      <p className="text-xs text-muted-foreground">Mock tests never send, post or save anything.</p>
      <Modal open={asking} onOpenChange={setAsking}>
        <ModalContent title="Run this step for real?" description="Only this step runs, with the sample data shown."
          footer={<><ModalClose asChild><Button variant="outline">Cancel</Button></ModalClose><Button variant="danger" loading={starting} onClick={() => void runLive()}>Run for real</Button></>}>
          <p className="text-sm">{effect ?? "It changes nothing outside this app."}</p>
        </ModalContent>
      </Modal>
    </div>
  );
}
