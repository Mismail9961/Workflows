"use client";

import { ErrorState } from "@/components/ui/error-state";

export default function AppError({ retry }: { retry: () => void }) {
  return <ErrorState onRetry={retry} />;
}
