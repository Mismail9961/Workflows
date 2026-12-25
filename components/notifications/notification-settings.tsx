"use client";

import { useOptimistic } from "react";
import { setPreference } from "@/app/actions/alerts";
import { Switch } from "@/components/ui/switch";
import { useToastAction } from "@/components/ui/use-toast-action";
import type { Preference } from "@/lib/alerts/store";

/** Each person chooses for themselves, per workspace. */
export function NotificationSettings({ preferences }: { preferences: Preference[] }) {
  if (preferences.length === 0) return <p className="text-sm text-muted-foreground">Your role does not get alerts in this workspace.</p>;
  return (
    <ul className="divide-y rounded-lg border">
      <li className="flex items-center gap-4 p-4 text-sm text-muted-foreground"><span className="flex-1">Tell me when…</span><span className="w-16 text-center">In app</span><span className="w-16 text-center">Email</span></li>
      {preferences.map((p) => <PreferenceRow key={p.kind} saved={p} />)}
    </ul>
  );
}

function PreferenceRow({ saved }: { saved: Preference }) {
  const [now, show] = useOptimistic(saved);
  const { pending, run } = useToastAction();
  const change = (part: Partial<Preference>) => run(() => {
    const next = { ...now, ...part };
    show(next);
    return setPreference({ kind: next.kind, inApp: next.inApp, email: next.email });
  }, "Saved");
  return (
    <li className="flex items-center gap-4 p-4">
      <span className="flex-1 text-sm">{now.label}</span>
      <span className="flex w-16 justify-center"><Switch checked={now.inApp} disabled={pending} onCheckedChange={(inApp) => change({ inApp })} aria-label={`${now.label}: in app`} /></span>
      <span className="flex w-16 justify-center"><Switch checked={now.email} disabled={pending} onCheckedChange={(email) => change({ email })} aria-label={`${now.label}: email`} /></span>
    </li>
  );
}
