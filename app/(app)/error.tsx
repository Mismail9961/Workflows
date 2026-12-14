"use client";

import { ErrorState } from "@/components/layout/error-state";

export default function AppError({ retry }: { retry: () => void }) {
  return <ErrorState onRetry={retry} />;
}
