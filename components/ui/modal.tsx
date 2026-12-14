"use client";

import * as D from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Button } from "./button";

export const Modal = D.Root;
export const ModalTrigger = D.Trigger;
export const ModalClose = D.Close;

type ModalContentProps = ComponentProps<typeof D.Content> & { title: string; description?: string; footer?: ReactNode };

/** Centered dialog. Use for confirmations and short forms. Destructive confirmations go in `footer`. */
export function ModalContent({ title, description, footer, className, children, ...props }: ModalContentProps) {
  return (
    <D.Portal>
      <D.Overlay className="fixed inset-0 z-overlay bg-overlay data-[state=open]:animate-in data-[state=open]:fade-in" />
      <D.Content
        aria-describedby={description ? undefined : ""}
        className={cn(
          "fixed left-1/2 top-1/2 z-modal flex max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 flex-col rounded-xl border bg-background shadow-lg data-[state=open]:animate-in data-[state=open]:fade-in data-[state=open]:zoom-in-95",
          className,
        )}
        {...props}
      >
        <div className="flex items-start justify-between gap-4 border-b p-6">
          <div>
            <D.Title className="text-lg font-medium">{title}</D.Title>
            {description && <D.Description className="mt-1 text-sm text-muted-foreground">{description}</D.Description>}
          </div>
          <D.Close asChild><Button variant="ghost" size="icon" aria-label="Close" className="-mr-2 -mt-2"><X /></Button></D.Close>
        </div>
        <div className="overflow-y-auto p-6">{children}</div>
        {footer && <div className="flex flex-col-reverse gap-2 border-t p-4 sm:flex-row sm:justify-end">{footer}</div>}
      </D.Content>
    </D.Portal>
  );
}
