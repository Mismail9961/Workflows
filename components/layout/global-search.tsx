"use client";

import { Activity, Blocks, LayoutTemplate, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { loadFindable } from "@/app/actions/search";
import { CommandPalette } from "@/components/ui/command-palette";
import { IconButton } from "@/components/ui/icon-button";
import type { Permission } from "@/lib/auth/member";
import type { Found } from "@/lib/search";
import { NAV_ITEMS, visibleItems } from "./nav-items";

const ICONS = { automation: Blocks, run: Activity, template: LayoutTemplate };
const never = () => () => {};
const shortcut = () => (/Mac|iP/.test(navigator.platform) ? "⌘K" : "Ctrl K");

/** Jumps to pages, automations, recent runs and templates. Opens with Cmd/Ctrl+K. */
export function GlobalSearch({ permissions }: { permissions: Permission[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [found, setFound] = useState<Found[]>([]);
  const keys = useSyncExternalStore(never, shortcut, () => "Ctrl K");

  const change = useCallback((next: boolean) => {
    setOpen(next);
    if (next) loadFindable().then(setFound, () => {}); // the pages can still be found
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); change(!open); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, change]);

  const pages = visibleItems(NAV_ITEMS, permissions).map(({ href, label, icon: Icon }) => ({ id: href, label: `Go to ${label}`, icon: <Icon />, onSelect: () => router.push(href) }));
  const things = found.map(({ kind, id, label, hint, href }) => {
    const Icon = ICONS[kind];
    return { id: `${kind}-${id}`, label, hint, icon: <Icon />, onSelect: () => router.push(href) };
  });
  return (
    <>
      <button
        type="button"
        onClick={() => change(true)}
        className="hidden h-10 w-64 items-center gap-2 rounded-md border border-border-strong px-3 text-sm text-muted-foreground transition-colors duration-base hover:border-foreground/60 lg:flex"
      >
        <Search className="size-4" aria-hidden />
        <span className="flex-1 text-left">Search</span>
        <kbd className="rounded-sm border px-1.5 font-mono text-xs">{keys}</kbd>
      </button>
      <IconButton label="Search" className="lg:hidden" onClick={() => change(true)}><Search /></IconButton>
      <CommandPalette open={open} onOpenChange={change} items={[...pages, ...things]} />
    </>
  );
}
