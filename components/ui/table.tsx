import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** Scrolls sideways inside its own box on small screens, so the page never does. */
export function Table({ className, ...props }: ComponentProps<"table">) {
  return (
    <div tabIndex={0} role="region" aria-label={props["aria-label"]} className="w-full overflow-x-auto rounded-lg border">
      <table className={cn("w-full text-left text-sm", className)} {...props} />
    </div>
  );
}

export const TableHead = (p: ComponentProps<"thead">) => <thead className="bg-surface text-muted-foreground" {...p} />;
export const TableBody = (p: ComponentProps<"tbody">) => <tbody className="divide-y" {...p} />;

export function TableRow({ className, ...props }: ComponentProps<"tr">) {
  return <tr className={cn("transition-colors duration-fast hover:bg-surface", className)} {...props} />;
}

export function TableHeaderCell({ className, ...props }: ComponentProps<"th">) {
  return <th scope="col" className={cn("whitespace-nowrap px-4 py-3 font-medium", className)} {...props} />;
}

export function TableCell({ className, ...props }: ComponentProps<"td">) {
  return <td className={cn("px-4 py-3", className)} {...props} />;
}
