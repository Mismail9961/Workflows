import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Log in" };

// TODO(step 3): the real form.
export default function LoginPage() {
  return (
    <>
      <h1 className="text-2xl font-semibold">Log in</h1>
      <p className="mt-2 text-muted-foreground">Accounts are not available yet.</p>
      <Button asChild variant="outline" className="mt-6">
        <Link href="/dashboard">Preview the app</Link>
      </Button>
    </>
  );
}
