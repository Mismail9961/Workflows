import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/auth-form";
import { AuthHeading } from "@/components/auth/auth-heading";

export const metadata: Metadata = { title: "Choose a new password" };

// TODO(step 3): read the reset token from the link and show an "expired link" error state.
export default function ResetPasswordPage() {
  return (
    <>
      <AuthHeading title="Choose a new password" description="You will be logged out of other devices." />
      <AuthForm
        submitLabel="Save password"
        notice="Password saved. You can log in now."
        fields={[{ name: "password", label: "New password", type: "password", autoComplete: "new-password", hint: "At least 8 characters." }]}
      />
    </>
  );
}
