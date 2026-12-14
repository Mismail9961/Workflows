"use client";

import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Modal, ModalClose, ModalContent, ModalTrigger } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";

type Props = { trigger: ReactNode; title: string; description: string; field: string; action: string; done: string; initial?: string; primary?: boolean };

/** One-field dialog used for editing a budget and for the fake top-up. TODO(step 10): real budgets and top-up. */
export function AmountDialog({ trigger, title, description, field, action, done, initial = "", primary }: Props) {
  const toast = useToast();
  const [value, setValue] = useState(initial);
  const bad = !/^\d+(\.\d{1,2})?$/.test(value) || Number(value) <= 0;
  return (
    <Modal>
      <ModalTrigger asChild><Button variant={primary ? "primary" : "outline"} size="sm">{trigger}</Button></ModalTrigger>
      <ModalContent title={title} description={description}
        footer={<><ModalClose asChild><Button variant="outline">Cancel</Button></ModalClose><ModalClose asChild><Button disabled={bad} onClick={() => toast({ title: done, status: "success" })}>{action}</Button></ModalClose></>}>
        <FormField label={field} error={value && bad ? "Enter an amount like 25 or 25.50." : undefined}><Input inputMode="decimal" value={value} onChange={(e) => setValue(e.target.value)} /></FormField>
      </ModalContent>
    </Modal>
  );
}
