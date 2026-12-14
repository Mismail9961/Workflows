import { MobileNav } from "./mobile-nav";
import { NotificationsMenu } from "./notifications-menu";
import { ThemeToggle } from "./theme-toggle";
import { WorkspaceSwitcher } from "./workspace-switcher";

export function Topbar() {
  return (
    <header className="sticky top-0 z-topbar flex h-topbar items-center gap-2 border-b bg-background px-4 md:px-8">
      <MobileNav />
      <WorkspaceSwitcher />
      <div className="ml-auto flex items-center gap-1">
        <ThemeToggle />
        <NotificationsMenu />
      </div>
    </header>
  );
}
