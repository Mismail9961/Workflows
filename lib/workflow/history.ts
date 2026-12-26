const LIMIT = 100;
const MERGE_WITHIN_MS = 1000;

export type History<T> = { past: T[]; present: T; future: T[]; last?: { key: string; at: number } };

export const startHistory = <T>(present: T): History<T> => ({ past: [], present, future: [] });

/** `merge` groups quick changes of one kind, so undo takes back a typed word and not one letter. */
export function commit<T>(history: History<T>, next: T, at: number, merge?: string): History<T> {
  if (next === history.present) return history;
  const last = merge ? { key: merge, at } : undefined;
  if (merge && history.last?.key === merge && at - history.last.at < MERGE_WITHIN_MS) {
    return { ...history, present: next, future: [], last };
  }
  return { past: [...history.past, history.present].slice(-LIMIT), present: next, future: [], last };
}

export function undo<T>({ past, present, future }: History<T>): History<T> {
  if (past.length === 0) return { past, present, future };
  return { past: past.slice(0, -1), present: past.at(-1)!, future: [present, ...future] };
}

export function redo<T>({ past, present, future }: History<T>): History<T> {
  if (future.length === 0) return { past, present, future };
  return { past: [...past, present], present: future[0]!, future: future.slice(1) };
}
