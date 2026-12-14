import type { Metadata } from "next";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { ComponentGallery } from "./component-gallery";
import { TokenGallery } from "./token-gallery";

export const metadata: Metadata = { title: "Design system" };

/** Living style guide. Each pane forces its own theme so light and dark are visible together. */
export default function DesignSystemPage() {
  return (
    <div className="min-h-dvh bg-surface">
      <header className="sticky top-0 z-topbar flex h-topbar items-center justify-between border-b bg-background px-4 md:px-8">
        <h1 className="text-lg font-semibold">Design system</h1>
        <ThemeToggle />
      </header>
      <div className="mx-auto grid max-w-wide gap-6 p-4 md:p-8 xl:grid-cols-2">
        {(["light", "dark"] as const).map((theme) => (
          <section key={theme} aria-label={`${theme} theme`} className={`${theme} min-w-0 space-y-12 rounded-xl border bg-background p-6 text-foreground`}>
            <h2 className="text-3xl font-semibold capitalize">{theme}</h2>
            <TokenGallery />
            <ComponentGallery />
          </section>
        ))}
      </div>
    </div>
  );
}
