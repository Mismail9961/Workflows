"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { FilterChips } from "@/components/ui/filter-chips";
import { FormField } from "@/components/ui/form-field";
import { Modal, ModalClose, ModalContent } from "@/components/ui/modal";
import { Textarea } from "@/components/ui/textarea";
import type { RunMode } from "@/lib/orchestrator/types";
import type { Graph } from "@/lib/workflow/graph";
import { findNode } from "@/lib/workflow/registry";
import { startData } from "@/lib/workflow/sample";
import { nameOf, neighbours, reach } from "@/lib/workflow/validate";
import { parseSample } from "./sample-json";
import type { TestRun } from "./use-test-run";

const MODES = [["mock", "Mock"], ["live", "Live"]] as const;

/** Tests the whole automation. A live test lists every real action first. */
export function RunModal({ graph, test, open, onOpenChange }: { graph: Graph; test: TestRun; open: boolean; onOpenChange: (open: boolean) => void }) {
  const [mode, setMode] = useState<RunMode>("mock");
  const start = graph.nodes.find((n) => n.id === graph.trigger.nodeId);
  const example = JSON.stringify(start ? startData(start) : {}, null, 2);
  const [edited, setEdited] = useState<string>();
  const [error, setError] = useState<string>();
  const [pending, setPending] = useState(false);
  const included = reach(graph.trigger.nodeId, neighbours(graph, "source"));
  const effects = graph.nodes.filter((n) => included.has(n.id)).flatMap((n) => {
    const effect = findNode(n.type, n.typeVersion)?.sideEffect(n.config);
    return effect ? [{ id: n.id, text: `${nameOf(n)}: ${effect}` }] : [];
  });

  async function run() {
    const sample = parseSample(edited ?? example);
    if ("error" in sample) return setError(sample.error);
    setPending(true);
    const problem = await test.start(mode, sample.data);
    setPending(false);
    setError(problem ?? undefined);
    if (!problem) onOpenChange(false);
  }

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent title="Test this automation" description="Runs your draft from start to end."
        footer={<><ModalClose asChild><Button variant="outline">Cancel</Button></ModalClose><Button variant={mode === "live" ? "danger" : "primary"} loading={pending} onClick={() => void run()}>{mode === "live" ? "Run for real" : "Start mock test"}</Button></>}>
        <div className="space-y-5">
          <FilterChips label="Kind of test" options={MODES} value={mode} onChange={(v) => setMode(v as RunMode)} />
          {mode === "mock" && <p className="text-sm">Nothing is sent, posted or saved. Apps, waits and approvals answer at once with sample data.</p>}
          {mode === "live" && (
            <div role="alert" className="rounded-lg border border-warning/30 bg-warning/[0.06] p-4 text-sm">
              <p className="font-medium">{effects.length ? "These real actions can happen:" : "This runs for real, but changes nothing outside this app."}</p>
              {effects.length > 0 && <ul className="mt-2 list-disc space-y-1 break-words pl-5">{effects.map((e) => <li key={e.id}>{e.text}</li>)}</ul>}
            </div>
          )}
          <FormField label="Starting data" hint="An example of what the first step receives.">
            <Textarea value={edited ?? example} onChange={(e) => setEdited(e.target.value)} spellCheck={false} className="min-h-32 font-mono text-xs md:text-xs" />
          </FormField>
          {error && <p role="alert" className="text-sm text-danger">{error}</p>}
        </div>
      </ModalContent>
    </Modal>
  );
}
