import { Globe, Mail, MessageSquare, type LucideIcon } from "lucide-react";
import type { Connector } from "@/lib/workflow/node";

export const APP_ICONS: Record<Connector, LucideIcon> = { google: Mail, slack: MessageSquare, http: Globe };
