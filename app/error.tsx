"use client";

import { ServerCrash } from "lucide-react";
import { SystemPage } from "@/components/layout/system-page";
import { Button } from "@/components/ui/button";

export default function RootError({ retry }: { retry: () => void }) {
  return <SystemPage icon={ServerCrash} code="500" title="Something went wrong on our side" description="We have been told. Your work is saved. Try again in a moment." actions={<Button onClick={retry}>Try again</Button>} />;
}
