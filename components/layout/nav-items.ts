import {
  Activity, Blocks, CircleCheckBig, LayoutDashboard, LayoutTemplate, PlugZap,
  Settings, Sparkles, Users, Wallet, type LucideIcon,
} from "lucide-react";

export type NavItem = { href: string; label: string; icon: LucideIcon };

export const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/create", label: "Create", icon: Sparkles },
  { href: "/automations", label: "Automations", icon: Blocks },
  { href: "/templates", label: "Templates", icon: LayoutTemplate },
  { href: "/runs", label: "Runs", icon: Activity },
  { href: "/approvals", label: "Approvals", icon: CircleCheckBig },
  { href: "/connections", label: "Connections", icon: PlugZap },
  { href: "/usage", label: "Usage", icon: Wallet },
  { href: "/team", label: "Team", icon: Users },
  { href: "/settings", label: "Settings", icon: Settings },
];

// Phones show four tabs plus a "More" sheet with the rest.
const TAB_HREFS = ["/dashboard", "/create", "/automations", "/runs"];
export const TAB_ITEMS = NAV_ITEMS.filter((i) => TAB_HREFS.includes(i.href));
export const MORE_ITEMS = NAV_ITEMS.filter((i) => !TAB_HREFS.includes(i.href));
