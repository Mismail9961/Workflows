"use client";

import { useToast } from "./toast";
import { useAction } from "./use-action";
import type { FormResult } from "@/lib/auth/schemas";

/** For buttons without a form: the outcome is shown as a short message. */
export function useToastAction() {
  const toast = useToast();
  const { pending, run } = useAction();
  return {
    pending,
    run: (action: () => Promise<FormResult>, success: string) =>
      run(action, (r) => toast(r.error ? { title: r.error, status: "danger" } : { title: r.notice ?? success, status: "success" })),
  };
}
