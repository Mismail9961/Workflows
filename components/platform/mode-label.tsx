import { Badge } from "@/components/ui/badge";

/** MOCK never touches real services. LIVE does, so it uses the warning color. */
export function ModeLabel({ mode }: { mode: "mock" | "live" }) {
  return mode === "live" ? (
    <Badge status="warning" className="font-mono uppercase">Live · real actions</Badge>
  ) : (
    <Badge className="font-mono uppercase">Mock · test data</Badge>
  );
}
