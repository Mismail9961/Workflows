"use client";

import { copyTemplateAction } from "@/app/actions/templates";
import { Button } from "@/components/ui/button";
import { useToastAction } from "@/components/ui/use-toast-action";

/** Makes a draft and opens it in the editor. Schedules use the person's own time zone. */
export function CopyButton({ slug }: { slug: string }) {
  const { pending, run } = useToastAction();
  return <Button className="w-full" loading={pending} onClick={() => run(() => copyTemplateAction(slug, Intl.DateTimeFormat().resolvedOptions().timeZone), "Copied")}>Use this template</Button>;
}
