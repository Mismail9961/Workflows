import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// Teach tailwind-merge the custom spacing tokens so overrides resolve correctly.
const twMerge = extendTailwindMerge({
  extend: { theme: { spacing: ["sidebar", "topbar"] } },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const without = (object: object, key: string): Record<string, unknown> => Object.fromEntries(Object.entries(object).filter(([k]) => k !== key));
