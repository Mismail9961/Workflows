"use client";

import { Command } from "cmdk";
import * as D from "@radix-ui/react-dialog";
import { Search } from "lucide-react";
import type { ReactNode } from "react";

export type CommandItem = { id: string; label: string; icon?: ReactNode; onSelect: () => void };

type CommandPaletteProps = { open: boolean; onOpenChange: (open: boolean) => void; items: CommandItem[] };

/** TODO(step 5): the editor opens this with `/`; Cmd/Ctrl+K opens it elsewhere. */
export function CommandPalette({ open, onOpenChange, items }: CommandPaletteProps) {
  return (
    <D.Root open={open} onOpenChange={onOpenChange}>
      <D.Portal>
        <D.Overlay className="fixed inset-0 z-overlay bg-overlay" />
        <D.Content aria-describedby={undefined} className="fixed left-1/2 top-[15dvh] z-modal w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 overflow-hidden rounded-xl border bg-background shadow-lg">
          <D.Title className="sr-only">Command palette</D.Title>
          <Command label="Command palette">
            <div className="flex items-center gap-2 border-b px-4">
              <Search className="size-4 text-muted-foreground" aria-hidden />
              <Command.Input placeholder="Search…" className="h-12 flex-1 bg-transparent text-base outline-none placeholder:text-subtle-foreground md:text-sm" />
            </div>
            <Command.List className="max-h-72 overflow-y-auto p-1">
              <Command.Empty className="px-3 py-6 text-center text-sm text-muted-foreground">No results.</Command.Empty>
              {items.map((item) => (
                <Command.Item
                  key={item.id}
                  value={item.label}
                  onSelect={() => { item.onSelect(); onOpenChange(false); }}
                  className="flex min-h-touch cursor-pointer items-center gap-2 rounded-sm px-3 text-sm data-[selected=true]:bg-muted md:min-h-9 [&_svg]:size-4"
                >
                  {item.icon}
                  {item.label}
                </Command.Item>
              ))}
            </Command.List>
          </Command>
        </D.Content>
      </D.Portal>
    </D.Root>
  );
}
