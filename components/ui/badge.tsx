import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export const STATUSES = ["success", "warning", "danger", "info", "running", "waiting"] as const;
export type Status = (typeof STATUSES)[number] | "neutral";

const dot = {
  neutral: "bg-subtle-foreground", success: "bg-success", warning: "bg-warning",
  danger: "bg-danger", info: "bg-info", running: "bg-running animate-pulse", waiting: "bg-waiting",
} satisfies Record<Status, string>;

/** Small colored dot. Always pair it with text; color is never the only signal. */
export function StatusDot({ status = "neutral", className }: { status?: Status; className?: string }) {
  return <span aria-hidden className={cn("inline-block size-2 shrink-0 rounded-full", dot[status], className)} />;
}

const badgeVariants = cva("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium", {
  variants: {
    status: {
      neutral: "bg-muted text-muted-foreground",
      success: "border-success/30 bg-success/[0.06] text-success",
      warning: "border-warning/30 bg-warning/[0.06] text-warning",
      danger: "border-danger/30 bg-danger/[0.06] text-danger",
      info: "border-info/30 bg-info/[0.06] text-info",
      running: "border-running/30 bg-running/[0.06] text-running",
      waiting: "border-waiting/30 bg-waiting/[0.06] text-waiting",
    },
  },
  defaultVariants: { status: "neutral" },
});

export function Badge({ status, className, children, ...props }: ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return (
    <span className={cn(badgeVariants({ status }), className)} {...props}>
      <StatusDot status={status ?? "neutral"} />
      {children}
    </span>
  );
}
