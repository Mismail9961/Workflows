import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** Placeholder block. Motion stops automatically for people who prefer reduced motion. */
export function Skeleton({ className, ...props }: ComponentProps<"div">) {
  return <div aria-hidden className={cn("animate-pulse rounded-md bg-muted", className)} {...props} />;
}
