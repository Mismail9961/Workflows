import { Lock } from "lucide-react";
import type { Metadata } from "next";
import { HomeButton, SystemPage } from "@/components/layout/system-page";

export const metadata: Metadata = { title: "No permission" };

// Shown when requirePageAccess() finds the role does not allow a page.
export default function NoPermissionPage() {
  return <SystemPage icon={Lock} code="403" title="You do not have access to this" description="Ask a workspace Owner or Admin to change your role if you need it." actions={<HomeButton />} />;
}
