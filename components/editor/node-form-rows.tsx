"use client";

import { Plus, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";

type RowsProps = { label: string; hint?: string; optional?: boolean; error?: string; value: unknown; onChange: (value: unknown) => void };
type GroupProps = Omit<RowsProps, "value" | "onChange"> & { add: string; onAdd: () => void; children: ReactNode };

function Group({ label, hint, optional, error, add, onAdd, children }: GroupProps) {
  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-medium">{label}{optional && <span className="ml-1 font-normal text-muted-foreground">(optional)</span>}</legend>
      {children}
      <Button variant="outline" size="sm" onClick={onAdd}><Plus aria-hidden />{add}</Button>
      {hint && !error && <p className="text-sm text-muted-foreground">{hint}</p>}
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
    </fieldset>
  );
}

const Row = ({ remove, onRemove, children }: { remove: string; onRemove: () => void; children: ReactNode }) => (
  <div className="flex items-center gap-2">{children}<IconButton label={remove} onClick={onRemove}><X /></IconButton></div>
);

const replace = <T,>(all: T[], index: number, item: T) => all.map((old, i) => (i === index ? item : old));
const without = <T,>(all: T[], index: number) => all.filter((_, i) => i !== index);

/** Names and values. Rows are kept here while typing, because a half-typed name can briefly match another one. */
export function PairsInput({ value, onChange, ...group }: RowsProps) {
  const [rows, setRows] = useState<[string, string][]>(() => Object.entries((value ?? {}) as Record<string, string>));
  const update = (next: [string, string][]) => {
    setRows(next);
    onChange(Object.fromEntries(next.filter(([name, text]) => name || text)));
  };
  const repeated = rows.find(([name], i) => name && rows.findIndex(([other]) => other === name) !== i)?.[0];
  return (
    <Group {...group} error={repeated ? `“${repeated}” is used twice. Only the last one counts.` : group.error} add="Add" onAdd={() => update([...rows, ["", ""]])}>
      {rows.map(([name, text], i) => (
        <Row key={i} remove={`Remove row ${i + 1}`} onRemove={() => update(without(rows, i))}>
          <Input aria-label={`Name ${i + 1}`} placeholder="Name" value={name} onChange={(e) => update(replace(rows, i, [e.target.value, text]))} />
          <Input aria-label={`Value ${i + 1}`} placeholder="Value" value={text} onChange={(e) => update(replace(rows, i, [name, e.target.value]))} />
        </Row>
      ))}
    </Group>
  );
}

export function ListInput({ value, onChange, ...group }: RowsProps) {
  const rows = Array.isArray(value) ? (value as string[]) : [];
  return (
    <Group {...group} add="Add column" onAdd={() => onChange([...rows, ""])}>
      {rows.map((text, i) => (
        <Row key={i} remove={`Remove column ${i + 1}`} onRemove={() => onChange(without(rows, i))}>
          <Input aria-label={`Column ${i + 1}`} placeholder="{{email}}" value={text} onChange={(e) => onChange(replace(rows, i, e.target.value))} />
        </Row>
      ))}
    </Group>
  );
}

type Case = { id: string; value: string };

export function CasesInput({ value, onChange, ...group }: RowsProps) {
  const rows = Array.isArray(value) ? (value as Case[]) : [];
  // Ids are never reused, so an old line cannot attach itself to a new path.
  const newId = () => `case-${crypto.randomUUID().slice(0, 8)}`;
  return (
    <Group {...group} add="Add path" onAdd={() => onChange([...rows, { id: newId(), value: "" }])}>
      {rows.map((row, i) => (
        <Row key={row.id} remove={`Remove path ${i + 1}`} onRemove={() => onChange(without(rows, i))}>
          <Input aria-label={`Path ${i + 1}`} placeholder="Value" value={row.value} onChange={(e) => onChange(replace(rows, i, { ...row, value: e.target.value }))} />
        </Row>
      ))}
    </Group>
  );
}
