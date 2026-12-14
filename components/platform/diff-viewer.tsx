import { cn } from "@/lib/utils";

export type DiffLine = { kind: "same" | "add" | "remove"; text: string };

const mark = { same: " ", add: "+", remove: "−" } as const;
const word = { same: "", add: "Added: ", remove: "Removed: " } as const;

/** Before/after diff. The +/− signs and hidden labels mean color is not the only cue. */
export function DiffViewer({ lines, label = "Proposed change" }: { lines: DiffLine[]; label?: string }) {
  return (
    <pre aria-label={label} tabIndex={0} className="overflow-x-auto rounded-lg border bg-surface py-2 font-mono text-xs leading-6">
      {lines.map((l, i) => (
        <div key={i} className={cn("flex px-3", l.kind === "add" && "bg-success/[0.08]", l.kind === "remove" && "bg-danger/[0.06]")}>
          <span aria-hidden className="w-4 shrink-0 select-none text-muted-foreground">{mark[l.kind]}</span>
          <span className="sr-only">{word[l.kind]}</span>
          <code className="whitespace-pre">{l.text}</code>
        </div>
      ))}
    </pre>
  );
}
