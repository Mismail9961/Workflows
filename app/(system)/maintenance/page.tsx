import { Wrench } from "lucide-react";
import type { Metadata } from "next";
import { SystemPage } from "@/components/layout/system-page";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Back soon" };

// TODO: switch on during planned downtime.
export default function MaintenancePage() {
  return <SystemPage icon={Wrench} title="We are making improvements" description="Automations that are already live keep running. The app will be back shortly." actions={<Button asChild variant="outline"><a href="/maintenance">Check again</a></Button>} />;
}
