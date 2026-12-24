import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { login } from "@/app/actions/auth";
import { AuthForm } from "@/components/auth/auth-form";
import { AuthHeading } from "@/components/auth/auth-heading";
import { safeNext } from "@/lib/auth/schemas";
import { getUser } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; saved?: string }> }) {
  const query = await searchParams;
  const next = safeNext(query.next);
  if (await getUser()) redirect(next ?? "/dashboard");
  return (
    <>
      <AuthHeading title="Welcome back" description="Log in to your workspace." />
      {query.saved === "password" && <p role="status" className="rounded-md border p-3 text-sm">Password saved. You can log in now.</p>}
      <AuthForm
        action={login}
        submitLabel="Log in"
        hidden={{ next }}
        fields={[
          { name: "email", label: "Email", type: "email", autoComplete: "email" },
          { name: "password", label: "Password", type: "password", autoComplete: "current-password" },
        ]}
      />
      <div className="flex flex-col gap-2 text-sm text-muted-foreground">
        <Link href="/forgot-password" className="underline underline-offset-4 hover:text-foreground">Forgot your password?</Link>
        <p>New here? <Link href={next ? `/signup?next=${encodeURIComponent(next)}` : "/signup"} className="font-medium text-foreground underline underline-offset-4">Create an account</Link></p>
      </div>
    </>
  );
}
