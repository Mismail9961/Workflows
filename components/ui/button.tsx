import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-sm text-sm font-medium transition-[color,background-color,border-color,transform] duration-base hover:-translate-y-px active:translate-y-0 disabled:pointer-events-none disabled:opacity-50 aria-busy:cursor-progress [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "bg-primary text-primary-foreground hover:bg-primary/85 active:bg-primary/75",
        outline: "border border-border-strong/60 bg-background hover:border-foreground hover:bg-muted active:bg-border",
        accent: "bg-accent text-accent-foreground hover:bg-accent/85 active:bg-accent/75",
        ghost: "hover:bg-muted active:bg-border",
        danger: "bg-danger text-background hover:bg-danger/85 active:bg-danger/75",
      },
      size: {
        sm: "h-10 px-4 md:h-9",
        default: "h-11 px-5",
        lg: "h-12 px-7 text-base",
        icon: "size-11 md:size-10 hover:translate-y-0",
      },
    },
    defaultVariants: { variant: "primary", size: "default" },
  },
);

export type ButtonProps = ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean; loading?: boolean };

export function Button({ className, variant, size, asChild, loading, disabled, children, ...props }: ButtonProps) {
  const classes = cn(buttonVariants({ variant, size }), className);
  if (asChild) return <Slot className={classes} {...props}>{children}</Slot>;
  return (
    <button className={classes} disabled={disabled || loading} aria-busy={loading || undefined} {...props}>
      {loading && <Loader2 className="animate-spin" aria-hidden />}
      {children}
    </button>
  );
}
