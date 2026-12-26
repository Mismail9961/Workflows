"use client";

import { useState } from "react";
import { saveLimit, topUp } from "@/app/actions/budgets";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Modal, ModalClose, ModalContent, ModalTrigger } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import { useAction } from "@/components/ui/use-action";
import type { FormResult } from "@/lib/auth/schemas";

type AmountDialogProps = { trigger: string; label?: string; title: string; description: string; field: string; action: string; initial?: string; primary?: boolean; onSave: (amount: string) => Promise<FormResult> };

/** Asks for one amount in dollars. */
function AmountDialog({ trigger, label, title, description, field, action, initial = "", primary, onSave }: AmountDialogProps) {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(initial);
  const { pending, result, setResult, run } = useAction();
  const bad = !/^\d{1,6}(\.\d{1,2})?$/.test(value.trim()) || Number(value) <= 0;
  const show = (next: boolean) => { setOpen(next); setValue(initial); setResult({}); };
  const save = () => run(() => onSave(value), (r) => {
    if (r.error) return;
    setOpen(false);
    toast({ title: r.notice ?? "Saved", status: "success" });
  });
  return (
    <Modal open={open} onOpenChange={show}>
      <ModalTrigger asChild><Button variant={primary ? "primary" : "outline"} size="sm" aria-label={label}>{trigger}</Button></ModalTrigger>
      <ModalContent title={title} description={description}
        footer={<><ModalClose asChild><Button variant="outline">Cancel</Button></ModalClose><Button disabled={bad} loading={pending} onClick={save}>{action}</Button></>}>
        <form onSubmit={(e) => { e.preventDefault(); if (!bad && !pending) save(); }}>
          <FormField label={field} error={value && bad ? "Enter an amount like 25 or 25.50." : result.error}><Input inputMode="decimal" value={value} onChange={(e) => setValue(e.target.value)} /></FormField>
        </form>
      </ModalContent>
    </Modal>
  );
}

const inDollars = (micros: number | null) => (micros === null ? "" : String(micros / 1_000_000));

/** For one automation, or for the whole workspace without `automation`. */
export function LimitDialog({ limit, automation }: { limit: number | null; automation?: { id: string; name: string } }) {
  return (
    <AmountDialog trigger={limit === null ? "Set limit" : "Edit limit"} label={automation && `${limit === null ? "Set" : "Edit"} limit for ${automation.name}`} title={automation ? `Limit for ${automation.name}` : "Monthly limit"}
      description={`What ${automation ? "this automation" : "all automations together"} may cost each month. At the limit, no new runs start.`} field="Monthly limit ($)" action="Save limit" initial={inDollars(limit)} onSave={(amount) => saveLimit(amount, automation?.id)} />
  );
}

export const CreditDialog = ({ primary }: { primary?: boolean }) => (
  <AmountDialog primary={primary} trigger="Add credit" title="Add credit" description="This is a preview: no real payment is taken. The credit raises this month's limit." field="Amount ($)" action="Add credit" onSave={topUp} />
);
