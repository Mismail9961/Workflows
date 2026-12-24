import { Workflow } from "lucide-react";
import { cn } from "@/lib/utils";

export const APP_NAME = "Automate";

/** Logo mark and name. `inverse` is for dark surfaces such as the sidebar. */
export function Brand({ inverse = false }: { inverse?: boolean }) {
  return (
    <span className="flex items-center gap-2.5 text-[17px] font-semibold tracking-tight">
      <span className={cn("grid size-7 place-items-center rounded-md", inverse ? "bg-neutral-50 text-neutral-900" : "bg-foreground text-background")}>
        <Workflow className="size-4" aria-hidden />
      </span>
      {APP_NAME}
    </span>
  );
}
