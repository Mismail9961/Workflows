import type { DiffLine } from "@/components/platform/diff-viewer";
import { redact } from "@/lib/security/redact";
import type { Data, NodeDefinition } from "@/lib/workflow/node";

/** A step's settings before and after, one line at a time. Keys and passwords stay hidden. */
export function settingLines({ fields }: Pick<NodeDefinition, "fields">, before: Data, after: Data): DiffLine[] {
  const keys = [...new Set([...fields.map((f) => f.key), ...Object.keys(before), ...Object.keys(after)])].filter((k) => k !== "connectionId");
  return keys.flatMap((key): DiffLine[] => {
    const label = fields.find((f) => f.key === key)?.label ?? key;
    const [old, now] = [show(key, before[key]), show(key, after[key])];
    if (old.join("\n") === now.join("\n")) return now.length ? [{ kind: "same", text: `${label}: ${now[0]!.slice(0, 80)}${now.length > 1 || now[0]!.length > 80 ? " …" : ""}` }] : [];
    if (old.length <= 1 && now.length <= 1) return [...mark("remove", old, `${label}: `), ...mark("add", now, `${label}: `)];
    let start = 0;
    while (start < Math.min(old.length, now.length) && old[start] === now[start]) start++;
    let end = 0;
    while (end < Math.min(old.length, now.length) - start && old.at(-1 - end) === now.at(-1 - end)) end++;
    return [
      { kind: "same", text: `${label}:` }, ...mark("same", now.slice(0, start), "  "),
      ...mark("remove", old.slice(start, old.length - end), "  "), ...mark("add", now.slice(start, now.length - end), "  "), ...mark("same", now.slice(now.length - end), "  "),
    ];
  });
}

const mark = (kind: DiffLine["kind"], lines: string[], before: string) => lines.map((l) => ({ kind, text: before + l }));

function show(key: string, value: unknown): string[] {
  const safe = (redact({ [key]: value }) as Data)[key];
  if (safe === undefined || safe === null || safe === "" || (typeof safe === "object" && Object.keys(safe).length === 0)) return [];
  return (typeof safe === "string" ? safe : JSON.stringify(safe, null, 2)).split("\n");
}
