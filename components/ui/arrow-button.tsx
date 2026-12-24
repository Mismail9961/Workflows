import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

type ArrowButtonProps = { href: string; children: string; variant?: "primary" | "outline"; className?: string };

const look = {
  primary: "border-foreground bg-foreground text-background hover:bg-foreground/85",
  outline: "border-border-strong/60 bg-background text-foreground hover:border-foreground",
} as const;

const divider = { primary: "border-background/20", outline: "border-border-strong/60" } as const;

/** Link styled as a two-part button: label, then a chevron cell that slides on hover. */
export function ArrowButton({ href, children, variant = "primary", className }: ArrowButtonProps) {
  return (
    <Link
      href={href}
      className={cn("group inline-flex min-h-12 items-stretch rounded-sm border text-[15px] font-medium transition-colors duration-base", look[variant], className)}
    >
      <span className="flex flex-1 items-center px-5">{children}</span>
      <span aria-hidden className={cn("grid w-12 place-items-center border-l", divider[variant])}>
        <ChevronRight className="size-4 transition-transform duration-base group-hover:translate-x-0.5" />
      </span>
    </Link>
  );
}
