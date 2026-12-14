"use client";

import * as Sw from "@radix-ui/react-switch";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function Switch({ className, ...props }: ComponentProps<typeof Sw.Root>) {
  return (
    <Sw.Root
      className={cn(
        "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border border-border-strong bg-muted transition-colors duration-base before:absolute before:-inset-2 before:content-[''] hover:border-foreground disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:border-primary data-[state=checked]:bg-primary",
        className,
      )}
      {...props}
    >
      <Sw.Thumb className="block size-4 translate-x-1 rounded-full bg-foreground transition-transform duration-base data-[state=checked]:translate-x-6 data-[state=checked]:bg-primary-foreground" />
    </Sw.Root>
  );
}
