"use client";

import { newAutomation } from "@/app/actions/automations";
import { Button, type ButtonProps } from "@/components/ui/button";
import { useToastAction } from "@/components/ui/use-toast-action";

/** Creates an empty automation and opens it in the editor. */
export function NewAutomationButton({ children = "Start with an empty canvas", ...props }: Omit<ButtonProps, "onClick" | "asChild">) {
  const { pending, run } = useToastAction();
  return <Button variant="outline" loading={pending} onClick={() => run(newAutomation, "Automation created")} {...props}>{children}</Button>;
}
