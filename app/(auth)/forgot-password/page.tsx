import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "@/components/auth/auth-form";
import { AuthHeading } from "@/components/auth/auth-heading";

export const metadata: Metadata = { title: "Forgot password" };

export default function ForgotPasswordPage() {
  return (
    <>
      <AuthHeading title="Reset your password" description="Enter your email and we will send you a link." />
      <AuthForm
        submitLabel="Send reset link"
        notice="If an account exists for that email, a link is on its way."
        fields={[{ name: "email", label: "Email", type: "email", autoComplete: "email" }]}
      />
      <Link href="/login" className="text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground">Back to log in</Link>
    </>
  );
}
