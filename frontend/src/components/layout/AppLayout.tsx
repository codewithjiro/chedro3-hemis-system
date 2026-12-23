import { type ReactNode, useState } from 'react';

import TopBar, { TOP_BAR_HEIGHT } from './TopBar';
import Sidebar from './Sidebar';

interface AppLayoutProps {
  children: ReactNode;
}

export default function AppLayout({ children }: AppLayoutProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50">
      <TopBar
        sidebarCollapsed={collapsed}
        onToggleSidebar={() => setCollapsed(!collapsed)}
        onOpenMobileSidebar={() => setMobileOpen(true)}
      />
      <Sidebar
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onToggleCollapse={() => setCollapsed(!collapsed)}
        onCloseMobile={() => setMobileOpen(false)}
        topOffset={TOP_BAR_HEIGHT}
      />

      <main className={collapsed ? 'lg:ml-[68px]' : 'lg:ml-64'} style={{ paddingTop: TOP_BAR_HEIGHT }}>
        <div className="p-4 sm:p-6 lg:p-8">{children}</div>
      </main>
    </div>
  );
}
