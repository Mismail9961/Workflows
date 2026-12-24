import { GlobalSearch } from "./global-search";
import { NotificationsMenu } from "./notifications-menu";
import { ThemeToggle } from "./theme-toggle";
import { UserMenu } from "./user-menu";
import { WorkspaceSwitcher } from "./workspace-switcher";

export function Topbar() {
  return (
    <header className="sticky top-0 z-topbar flex h-topbar items-center gap-2 border-b bg-background/80 px-4 backdrop-blur-md md:px-8">
      <WorkspaceSwitcher />
      <div className="ml-auto flex items-center gap-1">
        <GlobalSearch />
        <ThemeToggle />
        <NotificationsMenu />
        <UserMenu />
      </div>
    </header>
  );
}
