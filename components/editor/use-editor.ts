"use client";

import { useCallback, useEffect, useReducer, useState } from "react";
import { saveAutomation } from "@/app/actions/automations";
import { Autosaver, type SaveStatus } from "@/lib/workflow/autosave";
import type { Graph } from "@/lib/workflow/graph";
import { commit, redo, startHistory, undo, type History } from "@/lib/workflow/history";

type Action = { type: "change"; edit: (graph: Graph) => Graph; merge?: string; at: number } | { type: "undo" } | { type: "redo" };

function reducer(history: History<Graph>, action: Action): History<Graph> {
  if (action.type === "undo") return undo(history);
  if (action.type === "redo") return redo(history);
  return commit(history, action.edit(history.present), action.at, action.merge);
}

/** The automation being edited, with undo and autosave. */
export function useEditor(id: string, initial: { graph: Graph; revision: number }) {
  const [history, dispatch] = useReducer(reducer, initial.graph, startHistory);
  const [status, setStatus] = useState<SaveStatus>("saved");
  const [saver] = useState(() => new Autosaver(initial.graph, initial.revision, (graph, revision) => saveAutomation(id, revision, graph), setStatus));
  const graph = history.present;

  useEffect(() => saver.change(graph), [saver, graph]);
  useEffect(() => () => void saver.flush(), [saver]); // leaving through a link
  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => { if (["unsaved", "saving", "error"].includes(saver.status)) event.preventDefault(); };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [saver]);

  const change = useCallback((edit: (graph: Graph) => Graph, merge?: string) => dispatch({ type: "change", edit, merge, at: Date.now() }), []);
  return {
    graph, status, change,
    save: () => void saver.flush(),
    settle: () => saver.settle(),
    savedRevision: () => saver.savedRevision,
    undo: () => dispatch({ type: "undo" }), redo: () => dispatch({ type: "redo" }),
    canUndo: history.past.length > 0, canRedo: history.future.length > 0,
  };
}
