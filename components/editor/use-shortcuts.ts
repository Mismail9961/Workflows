"use client";

import { useEffect } from "react";

type Shortcuts = { undo: () => void; redo: () => void; save: () => void; duplicate: () => void; remove: () => void; add: () => void };

/** Cmd/Ctrl+Z, Shift+Cmd/Ctrl+Z, Cmd/Ctrl+Y, Cmd/Ctrl+S, Cmd/Ctrl+D, Delete and "/". */
export function useShortcuts(actions: Shortcuts) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      const command = event.metaKey || event.ctrlKey;
      const run = (action: () => void) => { event.preventDefault(); action(); };
      if (command && key === "s") return run(actions.save);
      const target = event.target instanceof HTMLElement ? event.target : document.body;
      if (target.closest("input, textarea, select, [contenteditable], [role=dialog], [role=listbox]")) return;
      if (command && key === "z") return run(event.shiftKey ? actions.redo : actions.undo);
      if (command && key === "y") return run(actions.redo);
      if (command && key === "d") return run(actions.duplicate);
      if (command || event.altKey) return;
      if (key === "/") return run(actions.add);
      // Only from the canvas, so Delete on a focused button in the side panel does not remove the step.
      if ((key === "delete" || key === "backspace") && (target === document.body || target.closest(".react-flow"))) run(actions.remove);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [actions]);
}
