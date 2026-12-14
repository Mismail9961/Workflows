import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "@/components/auth/auth-form";
import { AuthHeading } from "@/components/auth/auth-heading";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <>
      <AuthHeading title="Welcome back" description="Log in to your workspace." />
      <AuthForm
        submitLabel="Log in"
        notice="Accounts are not available yet. This is a preview."
        fields={[
          { name: "email", label: "Email", type: "email", autoComplete: "email" },
          { name: "password", label: "Password", type: "password", autoComplete: "current-password" },
        ]}
      />
      <div className="flex flex-col gap-2 text-sm text-muted-foreground">
        <Link href="/forgot-password" className="underline underline-offset-4 hover:text-foreground">Forgot your password?</Link>
        <p>New here? <Link href="/signup" className="font-medium text-foreground underline underline-offset-4">Create an account</Link></p>
        <Link href="/onboarding/welcome" className="underline underline-offset-4 hover:text-foreground">Preview setup</Link>
        <Link href="/dashboard" className="underline underline-offset-4 hover:text-foreground">Preview the app</Link>
      </div>
    </>
  );
}
