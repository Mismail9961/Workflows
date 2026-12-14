import { TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center px-6 py-24 text-center">
      <TriangleAlert className="mb-4 size-6 text-danger" aria-hidden />
      <h2 className="text-lg font-medium">Something went wrong</h2>
      <p className="mt-1 text-muted-foreground">We could not load this page. Your work is not affected.</p>
      <Button className="mt-6" variant="outline" onClick={onRetry}>
        Try again
      </Button>
    </div>
  );
}
