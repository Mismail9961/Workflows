import {
  Activity, Blocks, LayoutDashboard, LayoutTemplate, PlugZap,
  Settings, Sparkles, Users, Wallet, type LucideIcon,
} from "lucide-react";

export type NavItem = { href: string; label: string; icon: LucideIcon };

export const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/create", label: "Create", icon: Sparkles },
  { href: "/automations", label: "Automations", icon: Blocks },
  { href: "/templates", label: "Templates", icon: LayoutTemplate },
  { href: "/runs", label: "Runs", icon: Activity },
  { href: "/connections", label: "Connections", icon: PlugZap },
  { href: "/usage", label: "Usage", icon: Wallet },
  { href: "/team", label: "Team", icon: Users },
  { href: "/settings", label: "Settings", icon: Settings },
];
