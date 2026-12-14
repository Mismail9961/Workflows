import { SearchX } from "lucide-react";
import { EmptyState } from "@/components/layout/empty-state";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-xl px-4 py-24">
      <EmptyState
        icon={SearchX}
        title="Page not found"
        description="This page does not exist or was moved."
        action={{ href: "/dashboard", label: "Go to dashboard" }}
      />
    </main>
  );
}
