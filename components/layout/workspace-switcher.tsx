"use client";

import { Check, ChevronsUpDown, Plus } from "lucide-react";
import Link from "next/link";
import { switchWorkspace } from "@/app/actions/settings";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useToast } from "@/components/ui/toast";
import { useAction } from "@/components/ui/use-action";
import type { WorkspaceSummary } from "@/lib/auth/member";

export function WorkspaceSwitcher({ workspaces, currentId }: { workspaces: WorkspaceSummary[]; currentId: string }) {
  const toast = useToast();
  const { pending, run } = useAction();
  const open = (id: string) => run(() => switchWorkspace(id), (r) => { if (r.error) toast({ title: r.error, status: "danger" }); });
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" aria-label="Switch workspace" loading={pending}>
          <span className="max-w-32 truncate sm:max-w-48">{workspaces.find((w) => w.id === currentId)?.name}</span>
          <ChevronsUpDown aria-hidden />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        {workspaces.map((w) => (
          <DropdownMenuItem key={w.id} disabled={w.id === currentId} onSelect={() => open(w.id)}>
            <span className="max-w-60 flex-1 truncate">{w.name}</span>{w.id === currentId && <Check className="size-4" aria-label="Current" />}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild><Link href="/onboarding/workspace"><Plus className="size-4" aria-hidden />New workspace</Link></DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
