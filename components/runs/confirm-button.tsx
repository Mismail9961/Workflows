"use client";

import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Modal, ModalClose, ModalContent, ModalTrigger } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import { useAction } from "@/components/ui/use-action";
import type { FormResult } from "@/lib/auth/schemas";

type ConfirmButtonProps = {
  trigger: string; title: string; description: string; confirm: string; cancel?: string;
  variant?: "primary" | "outline" | "danger"; danger?: boolean; children?: ReactNode; onConfirm: () => Promise<FormResult>;
};

/** Asks first, then does it and says how it went. */
export function ConfirmButton({ trigger, title, description, confirm, cancel = "Cancel", variant = "outline", danger, children, onConfirm }: ConfirmButtonProps) {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const { pending, run } = useAction();
  const go = () => run(onConfirm, (r) => {
    setOpen(false);
    toast(r.error ? { title: r.error, status: "danger" } : { title: r.notice ?? "Done", status: "success" });
  });
  return (
    <Modal open={open} onOpenChange={setOpen}>
      <ModalTrigger asChild><Button variant={variant}>{trigger}</Button></ModalTrigger>
      <ModalContent title={title} description={description}
        footer={<><ModalClose asChild><Button variant="outline">{cancel}</Button></ModalClose><Button variant={danger ? "danger" : "primary"} loading={pending} onClick={go}>{confirm}</Button></>}>
        {children ?? <p className="text-sm">Are you sure?</p>}
      </ModalContent>
    </Modal>
  );
}
