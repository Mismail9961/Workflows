import { MailCheck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { AuthHeading } from "@/components/auth/auth-heading";
import { ResendButton } from "@/components/auth/resend-button";

export const metadata: Metadata = { title: "Check your email" };

export default function VerifyEmailPage() {
  return (
    <>
      <MailCheck className="size-6" aria-hidden />
      <AuthHeading title="Check your email" description="We sent a link to confirm your address. It expires in 24 hours." />
      <ResendButton />
      <Link href="/login" className="text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground">Back to log in</Link>
    </>
  );
}
