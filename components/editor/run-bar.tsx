"use client";

import { X } from "lucide-react";
import Link from "next/link";
import { ModeLabel } from "@/components/platform/mode-label";
import { Badge } from "@/components/ui/badge";
import { IconButton } from "@/components/ui/icon-button";
import { DELAYED } from "@/lib/runs/status";
import type { TestRun } from "./use-test-run";

/** One line under the toolbar that follows the latest test. */
export function RunBar({ test }: { test: TestRun }) {
  const { current } = test;
  if (!current) return null;
  const view = current.view;
  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 border-b px-2 md:gap-x-3 md:px-4 py-1.5 text-sm">
      <span role="status" className="flex items-center gap-2">
        <span className="sr-only">Test:</span><Badge status={view?.badge ?? "neutral"}>{view?.label ?? "Starting"}</Badge>
      </span>
      {view && <ModeLabel mode={view.mode} />}
      <p className="order-last min-w-0 basis-full text-muted-foreground empty:hidden md:order-none md:flex-1 md:basis-0 md:truncate">{view?.error ?? (view?.delayed && DELAYED)}</p>
      <span className="ml-auto flex items-center gap-2">
      {view?.approvalId && <Link href={`/approvals/${view.approvalId}`} className="font-medium underline underline-offset-4">Review request</Link>}
      <Link href={`/runs/${current.runId}`} className="font-medium whitespace-nowrap underline underline-offset-4">View run</Link>
      <IconButton label="Hide test result" onClick={test.clear}><X /></IconButton>
      </span>
    </div>
  );
}
