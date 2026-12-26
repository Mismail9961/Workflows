"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Role } from "@/lib/team/roles";

type RoleSelectProps = { roles: Role[]; value: string; onValueChange: (role: string) => void; label: string; disabled?: boolean };

/** Every role except Owner, which cannot be handed out. */
export function RoleSelect({ roles, value, onValueChange, label, disabled }: RoleSelectProps) {
  return (
    <Select value={value} onValueChange={onValueChange} disabled={disabled}>
      <SelectTrigger aria-label={label} className="w-36"><SelectValue /></SelectTrigger>
      <SelectContent>{roles.filter((r) => r.key !== "owner").map((r) => <SelectItem key={r.key} value={r.key}>{r.name}</SelectItem>)}</SelectContent>
    </Select>
  );
}
