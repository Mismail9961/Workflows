"use client";

import Link from "next/link";
import { useState } from "react";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { Connection } from "@/lib/connections/types";
import type { Data, Field, NodeDefinition } from "@/lib/workflow/node";
import type { Issue } from "@/lib/workflow/validate";
import { CasesInput, ListInput, PairsInput } from "./node-form-rows";

export type ConnectionOption = Pick<Connection, "id" | "connector" | "name" | "account" | "status">;
const NO_ACCOUNT = "none"; // the list cannot hold an empty value
const optionLabel = ({ connector, name, account, status }: ConnectionOption) =>
  `${connector === "http" ? name : (account ?? name)}${status === "connected" ? "" : " (needs reconnecting)"}`;
type NodeFormProps = { definition: NodeDefinition; config: Data; issues: Issue[]; connections: ConnectionOption[]; onChange: (config: Data, key: string) => void };

const text = (value: unknown) => (typeof value === "string" || typeof value === "number" ? String(value) : "");

/** The settings form of any step, built from its field list. Give it a `key` per step so it starts fresh. */
export function NodeForm({ definition, config, issues, connections, onChange }: NodeFormProps) {
  // Problems show once a field was edited, so a new step does not open full of red text.
  const [touched, setTouched] = useState<Set<string>>(new Set());
  if (definition.fields.length === 0) return <p className="text-sm text-muted-foreground">This step has nothing to set up.</p>;
  return definition.fields.map((field) => (
    <FieldControl
      key={field.key}
      field={field}
      value={config[field.key]}
      error={touched.has(field.key) ? issues.find((i) => i.field === field.key)?.message : undefined}
      connections={connections}
      onChange={(value) => {
        setTouched(new Set(touched).add(field.key));
        onChange({ ...config, [field.key]: value }, field.key);
      }}
    />
  ));
}

type FieldControlProps = { field: Field; value: unknown; error?: string; connections: ConnectionOption[]; onChange: (value: unknown) => void };

function FieldControl({ field, value, error, connections, onChange }: FieldControlProps) {
  const { label, hint, optional, placeholder } = field;
  const wrap = { label, hint, optional, error };
  switch (field.kind) {
    case "text":
      return <FormField {...wrap}><Input value={text(value)} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} /></FormField>;
    case "textarea":
      return <FormField {...wrap}><Textarea value={text(value)} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} /></FormField>;
    case "number":
      return <FormField {...wrap}><Input type="number" min={0} step="any" value={text(value)} onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))} /></FormField>;
    case "select":
      return <Choice {...wrap} value={text(value)} options={field.options} onChange={onChange} />;
    case "connection": {
      const chosen = text(value);
      const options = connections.filter((c) => c.connector === field.connector).map((c) => ({ value: c.id, label: optionLabel(c) }));
      const removed = chosen !== "" && !options.some((o) => o.value === chosen);
      if (options.length || removed) {
        if (optional || !options.length) options.unshift({ value: NO_ACCOUNT, label: "No account" });
        return <Choice {...wrap} error={removed ? "This account was removed. Choose another one." : error} value={removed ? "" : chosen || (optional ? NO_ACCOUNT : "")} options={options} onChange={(v) => onChange(v === NO_ACCOUNT ? "" : v)} />;
      }
      return (
        <div className="space-y-1.5 text-sm">
          <p className="font-medium">{label}{optional && <span className="ml-1 font-normal text-muted-foreground">(optional)</span>}</p>
          <p className="text-muted-foreground">No account connected yet. <Link href="/connections" className="font-medium text-foreground underline underline-offset-4">Go to Connections</Link></p>
        </div>
      );
    }
    case "pairs": return <PairsInput {...wrap} value={value} onChange={onChange} />;
    case "list": return <ListInput {...wrap} value={value} onChange={onChange} />;
    case "cases": return <CasesInput {...wrap} value={value} onChange={onChange} />;
  }
}

type ChoiceProps = { label: string; hint?: string; optional?: boolean; error?: string; value: string; options: { value: string; label: string }[]; onChange: (value: string) => void };

function Choice({ label, hint, optional, error, value, options, onChange }: ChoiceProps) {
  return (
    <div className="space-y-1.5">
      <p className="text-sm font-medium">{label}{optional && <span className="ml-1 font-normal text-muted-foreground">(optional)</span>}</p>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger aria-label={label} aria-invalid={error ? true : undefined}><SelectValue placeholder="Choose" /></SelectTrigger>
        <SelectContent>{options.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent>
      </Select>
      {hint && !error && <p className="text-sm text-muted-foreground">{hint}</p>}
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
    </div>
  );
}
