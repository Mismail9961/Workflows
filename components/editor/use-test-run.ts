"use client";

import { useEffect, useState } from "react";
import { startTestRun } from "@/app/actions/runs";
import type { NodeState } from "@/components/platform/node-card";
import type { RunMode } from "@/lib/orchestrator/types";
import type { RunView } from "@/lib/runs/store";
import type { Graph } from "@/lib/workflow/graph";
import type { Data } from "@/lib/workflow/node";
import type { StepStatus } from "@/lib/workflow/plan";

const STATE: Record<StepStatus, NodeState> = {
  pending: "default", running: "running", waiting: "waiting", retrying: "waiting", approval_required: "waiting",
  succeeded: "success", failed: "error", skipped: "disabled", cancelled: "default",
};
type Current = { runId: string; graph: Graph; nodeId?: string; view?: RunView };

/** Starts a test on the worker and follows it. `save` must finish first, because the saved draft is what runs. */
export function useTestRun(workflowId: string, graph: Graph, save: () => Promise<boolean>) {
  const [current, setCurrent] = useState<Current>();
  const active = !!current && (current.view?.active ?? true);
  const slow = current?.view && ["waiting", "approval_required"].includes(current.view.status);
  const runId = current?.runId;

  useEffect(() => {
    if (!runId || !active) return;
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;
    const check = async () => {
      const response = await fetch(`/api/runs/${runId}`).catch(() => null); // offline: just ask again
      const view = response?.ok ? ((await response.json()) as RunView) : undefined;
      if (stopped) return;
      if (view) setCurrent((c) => (c?.runId === runId ? { ...c, view } : c));
      timer = setTimeout(() => void check(), slow ? 5000 : 1000);
    };
    timer = setTimeout(() => void check(), 400);
    return () => { stopped = true; clearTimeout(timer); };
  }, [runId, active, slow]);

  /** Null when it started, otherwise what is wrong. */
  async function start(mode: RunMode, payload: Data, nodeId?: string): Promise<string | null> {
    if (!(await save())) return "Your latest changes are not saved yet. Save them first.";
    const started = await startTestRun({ workflowId, mode, payload, nodeId }).catch(() => ({ error: "Could not start the test. Try again." }));
    if ("error" in started) return started.error;
    setCurrent({ runId: started.runId, graph, nodeId });
    return null;
  }

  /** Steps whose settings changed since the run started show no result. */
  const states: Record<string, NodeState> = {};
  for (const step of current?.view?.steps ?? []) {
    const then = current!.graph.nodes.find((n) => n.id === step.nodeId);
    if (then && graph.nodes.some((n) => n.id === then.id && n.config === then.config)) states[then.id] = STATE[step.status];
  }
  return { current, active, states, start, clear: () => setCurrent(undefined) };
}
export type TestRun = ReturnType<typeof useTestRun>;
