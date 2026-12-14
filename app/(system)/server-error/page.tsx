import { ServerCrash } from "lucide-react";
import type { Metadata } from "next";
import { HomeButton, SystemPage } from "@/components/layout/system-page";

export const metadata: Metadata = { title: "Something went wrong" };

// Static preview of the 500 page. The real one is app/error.tsx.
export default function ServerErrorPage() {
  return <SystemPage icon={ServerCrash} code="500" title="Something went wrong on our side" description="We have been told. Your work is saved. Try again in a moment." actions={<HomeButton label="Back to dashboard" />} />;
}
