import { MailCheck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { verifyEmail } from "@/app/actions/auth";
import { AuthForm } from "@/components/auth/auth-form";
import { AuthHeading } from "@/components/auth/auth-heading";
import { ResendButton } from "@/components/auth/resend-button";
import { tokenEmail } from "@/lib/auth/accounts";
import { safeNext } from "@/lib/auth/schemas";

export const metadata: Metadata = { title: "Confirm your email", referrer: "no-referrer" };
const link = "text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground";

/** Without a link it says "check your email"; with one it asks for the password to finish. */
export default async function VerifyEmailPage({ searchParams }: { searchParams: Promise<{ token?: string; next?: string }> }) {
  const { token, next } = await searchParams;
  if (typeof token !== "string") {
    return (
      <>
        <MailCheck className="size-6" aria-hidden />
        <AuthHeading title="Check your email" description="We sent you a link to confirm your address. It expires in 24 hours." />
        <ResendButton />
        <Link href="/login" className={link}>Back to log in</Link>
      </>
    );
  }
  const email = await tokenEmail(token, "verify");
  if (!email) {
    return (
      <>
        <AuthHeading title="This link no longer works" description="It has expired or was already used. If you confirmed your email before, just log in. If not, logging in sends you a new link." />
        <Link href="/login" className={link}>Go to log in</Link>
      </>
    );
  }
  return (
    <>
      <AuthHeading title="Confirm your email" description={`Enter the password you chose for ${email}.`} />
      <AuthForm action={verifyEmail} submitLabel="Confirm and continue" hidden={{ token, next: safeNext(next) }}
        fields={[{ name: "password", label: "Password", type: "password", autoComplete: "current-password" }]} />
      <Link href="/forgot-password" className={link}>Forgot your password?</Link>
    </>
  );
}
