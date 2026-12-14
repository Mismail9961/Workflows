import { SearchX } from "lucide-react";
import { HomeButton, SystemPage } from "@/components/layout/system-page";

export default function NotFound() {
  return <SystemPage icon={SearchX} code="404" title="Page not found" description="This page does not exist or was moved." actions={<HomeButton />} />;
}
