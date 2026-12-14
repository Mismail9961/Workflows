import { Workflow } from "lucide-react";

export const APP_NAME = "Automate";

export function Brand() {
  return (
    <span className="flex items-center gap-2 font-semibold">
      <Workflow className="size-5" aria-hidden />
      {APP_NAME}
    </span>
  );
}
