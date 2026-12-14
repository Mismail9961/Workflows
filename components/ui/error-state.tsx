import { TriangleAlert } from "lucide-react";
import { Button } from "./button";

type ErrorStateProps = { onRetry: () => void; title?: string; description?: string; retrying?: boolean };

export function ErrorState({
  onRetry,
  title = "Something went wrong",
  description = "We could not load this page. Your work is not affected.",
  retrying,
}: ErrorStateProps) {
  return (
    <div role="alert" className="flex flex-col items-center px-6 py-24 text-center">
      <TriangleAlert className="mb-4 size-6 text-danger" aria-hidden />
      <h2 className="text-lg font-medium">{title}</h2>
      <p className="mt-1 max-w-md text-muted-foreground">{description}</p>
      <Button className="mt-6" variant="outline" onClick={onRetry} loading={retrying}>
        Try again
      </Button>
    </div>
  );
}
