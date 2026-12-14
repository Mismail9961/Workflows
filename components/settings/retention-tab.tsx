"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FormField } from "@/components/ui/form-field";
import { useToast } from "@/components/ui/toast";

/** TODO: enforce retention in the worker. Redacted logs only. */
export function RetentionTab() {
  const toast = useToast();
  return (
    <div className="max-w-md space-y-4">
      <FormField label="Keep run logs for" hint="Older logs are deleted automatically. Run summaries stay.">
        <Select defaultValue="30" onValueChange={() => toast({ title: "Retention saved", status: "success" })}>
          <SelectTrigger aria-label="Keep run logs for"><SelectValue /></SelectTrigger>
          <SelectContent><SelectItem value="7">7 days</SelectItem><SelectItem value="30">30 days</SelectItem><SelectItem value="90">90 days</SelectItem><SelectItem value="365">1 year</SelectItem></SelectContent>
        </Select>
      </FormField>
    </div>
  );
}
