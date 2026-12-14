"use client";

import { useRouter } from "next/navigation";
import { ErrorState } from "@/components/ui/error-state";

export function ErrorRetry({ href }: { href: string }) {
  const router = useRouter();
  return <ErrorState onRetry={() => router.push(href)} />;
}
