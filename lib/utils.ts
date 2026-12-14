import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// Teach tailwind-merge the custom spacing tokens so overrides resolve correctly.
const twMerge = extendTailwindMerge({
  extend: { theme: { spacing: ["sidebar", "topbar"] } },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
