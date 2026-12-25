import { PauseCircle } from "lucide-react";
import { resumeAfterBudget } from "@/app/actions/budgets";
import { money } from "@/lib/format";
import { ConfirmButton } from "@/components/runs/confirm-button";

/** Shown when the workspace budget stopped everything. Nothing resumes until a person says so. */
export function PausedBanner({ left, canEdit }: { /** What is left this month, in millionths of a dollar. Null without a limit. */ left: number | null; canEdit: boolean }) {
  const enough = left === null || left > 0;
  return (
    <div role="alert" className="flex flex-col gap-3 rounded-lg border border-danger/40 p-4 sm:flex-row sm:items-center">
      <PauseCircle className="size-5 shrink-0 text-danger" aria-hidden />
      <div className="flex-1">
        <p className="font-medium">All automations are paused</p>
        <p className="text-sm text-muted-foreground">
          {left === null ? "There is no limit any more." : enough ? `${money(left)} is left this month.` : "This month's budget is used up."} {!canEdit ? "An owner or admin can resume them." : enough ? "Raise the limit or add credit if that is too little, then resume." : "Raise the limit or add credit, then resume."}
        </p>
      </div>
      {canEdit && enough && (
        <ConfirmButton variant="primary" trigger="Resume" title="Resume all automations?" confirm="Resume" cancel="Stay paused" description="Live automations start running again and may send real messages." onConfirm={resumeAfterBudget.bind(null, undefined)}>
          <p className="text-sm">Automations that someone paused by hand stay paused.</p>
        </ConfirmButton>
      )}
    </div>
  );
}
