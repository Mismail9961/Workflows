import type { AlertRow } from "@/lib/alerts/store";
import type { WorkspaceSummary } from "@/lib/auth/member";
import { GlobalSearch } from "./global-search";
import { NotificationsMenu } from "./notifications-menu";
import { ThemeToggle } from "./theme-toggle";
import { UserMenu } from "./user-menu";
import { WorkspaceSwitcher } from "./workspace-switcher";

type TopbarProps = { user: { name: string; email: string }; workspaces: WorkspaceSummary[]; currentId: string; alerts: AlertRow[] };

export function Topbar({ user, workspaces, currentId, alerts }: TopbarProps) {
  return (
    <header className="sticky top-0 z-topbar flex h-topbar items-center gap-2 border-b bg-background/80 px-4 backdrop-blur-md md:px-8">
      <WorkspaceSwitcher workspaces={workspaces} currentId={currentId} />
      <div className="ml-auto flex items-center gap-1">
        <GlobalSearch />
        <ThemeToggle />
        <NotificationsMenu alerts={alerts} />
        <UserMenu name={user.name} email={user.email} />
      </div>
    </header>
  );
}
