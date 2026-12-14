import type { ReactNode } from "react";
import { OnboardingSteps } from "@/components/auth/onboarding-steps";
import { Brand } from "@/components/layout/brand";
import { ThemeToggle } from "@/components/layout/theme-toggle";

// TODO(step 3): require a signed-in user without a workspace.
export default function OnboardingLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex h-topbar items-center justify-between gap-4 border-b px-4 md:px-8">
        <Brand />
        <OnboardingSteps />
        <ThemeToggle />
      </header>
      <main className="mx-auto w-full max-w-narrow flex-1 px-4 py-10 md:py-16">{children}</main>
    </div>
  );
}
