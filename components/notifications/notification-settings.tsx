"use client";

import { Switch } from "@/components/ui/switch";
import { useToast } from "@/components/ui/toast";
import { SETTINGS } from "./sample-data";

/** TODO(step 10): save per user and workspace. */
export function NotificationSettings() {
  const toast = useToast();
  const save = () => toast({ title: "Preference saved", status: "success" });
  return (
    <ul className="divide-y rounded-lg border">
      <li className="flex items-center gap-4 p-4 text-sm text-muted-foreground"><span className="flex-1">Tell me when…</span><span className="w-16 text-center">In app</span><span className="w-16 text-center">Email</span></li>
      {SETTINGS.map((s) => (
        <li key={s.id} className="flex items-center gap-4 p-4">
          <span className="flex-1 text-sm">{s.label}</span>
          <span className="flex w-16 justify-center"><Switch defaultChecked={s.app} onCheckedChange={save} aria-label={`${s.label}: in app`} /></span>
          <span className="flex w-16 justify-center"><Switch defaultChecked={s.email} onCheckedChange={save} aria-label={`${s.label}: email`} /></span>
        </li>
      ))}
    </ul>
  );
}
