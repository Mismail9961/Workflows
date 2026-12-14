"use client";

import * as A from "@radix-ui/react-avatar";
import { cn } from "@/lib/utils";

const initials = (name: string) => name.split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase()).join("");

export function Avatar({ name, src, className }: { name: string; src?: string; className?: string }) {
  return (
    <A.Root className={cn("inline-flex size-8 shrink-0 select-none items-center justify-center overflow-hidden rounded-full border bg-muted text-xs font-medium", className)}>
      {src && <A.Image src={src} alt="" className="size-full object-cover" />}
      <A.Fallback aria-label={name}>{initials(name)}</A.Fallback>
    </A.Root>
  );
}
