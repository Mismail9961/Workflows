"use client";

import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export const ONBOARDING_STEPS = [
  { href: "/onboarding/welcome", label: "Goal" },
  { href: "/onboarding/workspace", label: "Workspace" },
  { href: "/onboarding/invite", label: "Team" },
];

export function OnboardingSteps() {
  const pathname = usePathname();
  const current = ONBOARDING_STEPS.findIndex((s) => s.href === pathname);
  return (
    <ol aria-label="Setup progress" className="flex items-center gap-2 text-sm">
      {ONBOARDING_STEPS.map((s, i) => (
        <li key={s.href} aria-current={i === current ? "step" : undefined} className={cn("flex items-center gap-2", i > current ? "text-subtle-foreground" : "text-foreground")}>
          <span className={cn("grid size-6 place-items-center rounded-full border text-xs", i <= current && "border-primary bg-primary text-primary-foreground")}>{i + 1}</span>
          <span className={cn("hidden sm:inline", i === current && "font-medium")}>{s.label}</span>
          {i < ONBOARDING_STEPS.length - 1 && <span aria-hidden className="h-px w-6 bg-border-strong sm:w-10" />}
        </li>
      ))}
    </ol>
  );
}
