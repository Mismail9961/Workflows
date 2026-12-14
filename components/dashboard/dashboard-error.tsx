"use client";

import { useRouter } from "next/navigation";
import { ErrorState } from "@/components/ui/error-state";

export function DashboardError() {
  const router = useRouter();
  return <ErrorState onRetry={() => router.push("/dashboard")} title="We could not load your dashboard" />;
}
