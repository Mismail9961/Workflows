"use client";

import { useEffect, useState } from "react";
import { ModeLabel } from "@/components/platform/mode-label";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Textarea } from "@/components/ui/textarea";
import { portsOf } from "@/lib/workflow/edit";
import type { Graph, GraphNode } from "@/lib/workflow/graph";
import { StepError, type Data } from "@/lib/workflow/node";
import { runStep } from "@/lib/workflow/run-step";
import { mockContext, sampleInput } from "@/lib/workflow/sample";

type Result = { ok: true; output: Data; path?: string } | { ok: false; message: string };

function parseData(text: string): Data {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    throw new StepError("The sample data is not valid JSON.");
  }
  if (typeof value !== "object" || value === null || Array.isArray(value)) throw new StepError("The sample data must be a JSON object, such as { \"name\": \"Sam\" }.");
  return value as Data;
}

/** Mock test of one step. It runs in the browser and reaches nothing outside. TODO(step 6): live and full tests. */
export function StepTest({ graph, node, onTested }: { graph: Graph; node: GraphNode; onTested: (ok: boolean) => void }) {
  const [sample, setSample] = useState("{}");
  const [edited, setEdited] = useState<string>();
  const [result, setResult] = useState<Result>();
  const text = edited ?? sample;

  useEffect(() => {
    let current = true;
    void sampleInput(graph, node.id).then((data) => { if (current) setSample(JSON.stringify(data, null, 2)); });
    return () => { current = false; };
  }, [graph, node.id]);

  async function run() {
    try {
      const done = await runStep(node, "mock", mockContext(parseData(text)));
      if (done.kind !== "done") throw new StepError("This step did not finish.");
      const ports = portsOf(node);
      setResult({ ok: true, output: done.output, path: ports.length > 1 ? ports.find((p) => p.id === done.port)?.label : undefined });
      onTested(true);
    } catch (error) {
      setResult({ ok: false, message: error instanceof StepError ? error.message : "The test could not run." });
      onTested(false);
    }
  }

  return (
    <div className="space-y-4">
      <FormField label="Sample data" hint="An example of what this step gets from earlier steps. You can change it.">
        <Textarea value={text} onChange={(e) => setEdited(e.target.value)} spellCheck={false} className="min-h-40 font-mono text-xs md:text-xs" />
      </FormField>
      <div className="flex gap-2">
        <Button className="flex-1" onClick={() => void run()}>Run mock test</Button>
        {edited !== undefined && <Button variant="outline" onClick={() => setEdited(undefined)}>Reset data</Button>}
      </div>
      {result && (
        <div role="status" className="space-y-2">
          <div className="flex items-center justify-between"><h3 className="text-sm font-medium">{result.ok ? "It worked" : "It did not work"}</h3><ModeLabel mode="mock" /></div>
          {result.ok ? (
            <>
              {result.path && <p className="text-sm">Takes the path “{result.path}”.</p>}
              {!result.path && <pre className="overflow-x-auto rounded-md border bg-surface p-3 text-xs">{JSON.stringify(result.output, null, 2)}</pre>}
            </>
          ) : <p className="text-sm text-danger">{result.message}</p>}
        </div>
      )}
      <p className="text-xs text-muted-foreground">Mock tests never send, post or save anything. Live tests come with the runs feature.</p>
    </div>
  );
}
