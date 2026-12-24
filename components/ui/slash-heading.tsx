import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type SlashHeadingProps = { as?: "h1" | "h2"; id?: string; className?: string; children: ReactNode };

/** Large heading framed by light slashes: "/ Title /". The slashes are decoration only. */
export function SlashHeading({ as: Tag = "h2", id, className, children }: SlashHeadingProps) {
  return (
    <Tag id={id} className={cn("text-4xl font-medium leading-[1.06] tracking-[-0.035em] md:text-6xl", className)}>
      <span aria-hidden className="mr-[0.2em] font-light text-border-strong/70">/</span>
      {children}
      <span aria-hidden className="ml-[0.2em] font-light text-border-strong/70">/</span>
    </Tag>
  );
}
