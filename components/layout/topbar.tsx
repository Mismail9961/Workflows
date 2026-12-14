import { MobileNav } from "./mobile-nav";
import { NotificationsMenu } from "./notifications-menu";
import { WorkspaceSwitcher } from "./workspace-switcher";

export function Topbar() {
  return (
    <header className="sticky top-0 z-30 flex h-topbar items-center gap-2 border-b bg-background px-4 md:px-8">
      <MobileNav />
      <WorkspaceSwitcher />
      <div className="ml-auto">
        <NotificationsMenu />
      </div>
    </header>
  );
}
