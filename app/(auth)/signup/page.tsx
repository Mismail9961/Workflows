import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Create your account" };

// TODO(step 3): the real form.
export default function SignupPage() {
  return (
    <>
      <h1 className="text-2xl font-semibold">Create your account</h1>
      <p className="mt-2 text-muted-foreground">Accounts are not available yet.</p>
      <Button asChild variant="outline" className="mt-6">
        <Link href="/dashboard">Preview the app</Link>
      </Button>
    </>
  );
}
