import { NODES } from "./editor-data";

/** Overview of the whole canvas. TODO(step 5): replace with the React Flow minimap. */
export function Minimap() {
  return (
    <div aria-hidden className="absolute bottom-4 left-4 hidden h-24 w-36 rounded-md border bg-background p-2 shadow-sm md:block">
      <div className="flex h-full flex-col items-center justify-between">
        {NODES.filter((n) => !n.side).map((n) => <span key={n.id} className="h-2 w-10 rounded-sm bg-border-strong" />)}
        <div className="flex gap-2"><span className="h-2 w-8 rounded-sm bg-border-strong" /><span className="h-2 w-8 rounded-sm bg-border-strong" /></div>
      </div>
    </div>
  );
}
