"use client";

import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CommandPalette } from "@/components/ui/command-palette";
import { IconButton } from "@/components/ui/icon-button";
import { NAV_ITEMS } from "./nav-items";

/** Search and quick jump. TODO(step 5+): also search automations and runs. Opens with Cmd/Ctrl+K. */
export function GlobalSearch() {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setOpen((v) => !v); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const items = NAV_ITEMS.map(({ href, label, icon: Icon }) => ({ id: href, label: `Go to ${label}`, icon: <Icon />, onSelect: () => router.push(href) }));
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="hidden h-10 w-64 items-center gap-2 rounded-md border border-border-strong px-3 text-sm text-muted-foreground transition-colors duration-base hover:border-foreground/60 lg:flex"
      >
        <Search className="size-4" aria-hidden />
        <span className="flex-1 text-left">Search</span>
        <kbd className="rounded-sm border px-1.5 font-mono text-xs">⌘K</kbd>
      </button>
      <IconButton label="Search" className="lg:hidden" onClick={() => setOpen(true)}><Search /></IconButton>
      <CommandPalette open={open} onOpenChange={setOpen} items={items} />
    </>
  );
}
