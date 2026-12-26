import type { Metadata } from "next";
import { WelcomeForm } from "@/components/auth/welcome-form";
import { requireUser } from "@/lib/auth/session";

export const metadata: Metadata = { title: "What do you want to automate?" };

export default async function Page() {
  await requireUser();
  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold">What do you want to automate?</h1>
        <p className="text-muted-foreground">Tell us the task in your own words and we will help you build it.</p>
      </div>
      <WelcomeForm />
    </div>
  );
}
