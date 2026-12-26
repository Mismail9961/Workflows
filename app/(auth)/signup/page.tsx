import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { signup } from "@/app/actions/auth";
import { AuthForm } from "@/components/auth/auth-form";
import { AuthHeading } from "@/components/auth/auth-heading";
import { safeNext } from "@/lib/auth/schemas";
import { getUser } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Create account" };

export default async function SignupPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const next = safeNext((await searchParams).next);
  if (await getUser()) redirect(next ?? "/dashboard");
  return (
    <>
      <AuthHeading title="Create your account" description="Start automating in a few minutes." />
      <AuthForm
        action={signup}
        submitLabel="Create account"
        hidden={{ next }}
        fields={[
          { name: "name", label: "Full name", autoComplete: "name" },
          { name: "email", label: "Work email", type: "email", autoComplete: "email" },
          { name: "password", label: "Password", type: "password", autoComplete: "new-password", hint: "At least 8 characters." },
        ]}
      />
      <p className="text-sm text-muted-foreground">
        By creating an account you agree to the <Link href="/terms" className="text-foreground underline underline-offset-4">Terms</Link> and
        have read the <Link href="/privacy" className="text-foreground underline underline-offset-4">Privacy policy</Link>.
      </p>
      <p className="text-sm text-muted-foreground">
        Already have an account? <Link href={next ? `/login?next=${encodeURIComponent(next)}` : "/login"} className="font-medium text-foreground underline underline-offset-4">Log in</Link>
      </p>
    </>
  );
}
