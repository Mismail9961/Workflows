import type { Metadata } from "next";
import Link from "next/link";
import { resetPassword } from "@/app/actions/auth";
import { AuthForm } from "@/components/auth/auth-form";
import { AuthHeading } from "@/components/auth/auth-heading";
import { Button } from "@/components/ui/button";
import { tokenEmail } from "@/lib/auth/accounts";

export const metadata: Metadata = { title: "Choose a new password", referrer: "no-referrer" };

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  if (typeof token !== "string" || !(await tokenEmail(token, "reset"))) {
    return (
      <>
        <AuthHeading title="This link no longer works" description="It has expired or was already used." />
        <Button asChild className="w-full"><Link href="/forgot-password">Send a new link</Link></Button>
      </>
    );
  }
  return (
    <>
      <AuthHeading title="Choose a new password" description="You will be logged out on every device." />
      <AuthForm
        action={resetPassword}
        submitLabel="Save password"
        hidden={{ token }}
        fields={[{ name: "password", label: "New password", type: "password", autoComplete: "new-password", hint: "At least 8 characters." }]}
      />
    </>
  );
}
