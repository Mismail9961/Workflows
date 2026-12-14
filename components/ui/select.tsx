"use client";

import * as S from "@radix-ui/react-select";
import { Check, ChevronDown } from "lucide-react";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";
import { controlClass } from "./control";

export const Select = S.Root;
export const SelectValue = S.Value;

export function SelectTrigger({ className, children, ...props }: ComponentProps<typeof S.Trigger>) {
  return (
    <S.Trigger className={cn(controlClass, "flex h-11 items-center justify-between gap-2 text-left md:h-10", className)} {...props}>
      {children}
      <S.Icon><ChevronDown className="size-4 text-muted-foreground" aria-hidden /></S.Icon>
    </S.Trigger>
  );
}

export function SelectContent({ className, children, ...props }: ComponentProps<typeof S.Content>) {
  return (
    <S.Portal>
      <S.Content position="popper" sideOffset={6} className={cn("z-popover w-[var(--radix-select-trigger-width)] rounded-md border bg-background p-1 shadow", className)} {...props}>
        <S.Viewport>{children}</S.Viewport>
      </S.Content>
    </S.Portal>
  );
}

export function SelectItem({ className, children, ...props }: ComponentProps<typeof S.Item>) {
  return (
    <S.Item className={cn("flex min-h-touch cursor-pointer select-none items-center justify-between rounded-sm px-2 text-sm outline-none data-[disabled]:opacity-50 data-[highlighted]:bg-muted md:min-h-8", className)} {...props}>
      <S.ItemText>{children}</S.ItemText>
      <S.ItemIndicator><Check className="size-4" aria-hidden /></S.ItemIndicator>
    </S.Item>
  );
}
