"use client";

import { unstable_rethrow } from "next/navigation";
import { useState, useTransition } from "react";
import type { FormResult } from "@/lib/auth/schemas";

/** Runs a server action with a loading state. Keeps what was typed, unlike a plain form action. */
export function useAction() {
  const [pending, start] = useTransition();
  const [result, setResult] = useState<FormResult>({});

  function run(action: () => Promise<FormResult | void>, onDone?: (result: FormResult) => void) {
    start(async () => {
      try {
        const next = (await action()) ?? {};
        setResult(next);
        if (!next.errors) onDone?.(next);
      } catch (error) {
        unstable_rethrow(error); // redirects arrive as errors
        const failed = { error: "Something went wrong. Try again." };
        setResult(failed);
        onDone?.(failed);
      }
    });
  }
  return { pending, result, setResult, run };
}
