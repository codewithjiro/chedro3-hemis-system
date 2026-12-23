import { type ReactNode, useState } from 'react';

import TopBar, { TOP_BAR_HEIGHT } from './TopBar';
import Sidebar from './Sidebar';
import type { Account } from '@/auth/session';

interface AppLayoutProps {
  children: ReactNode;
  user: Account;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

export default function AppLayout({ children, user, theme, onToggleTheme }: AppLayoutProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50">
      <TopBar
        sidebarCollapsed={collapsed}
        onToggleSidebar={() => setCollapsed((current) => !current)}
        onOpenMobileSidebar={() => setMobileOpen(true)}
      />
      <Sidebar
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        topOffset={TOP_BAR_HEIGHT}
        user={user}
        theme={theme}
        onToggleTheme={onToggleTheme}
      />

      <main className={collapsed ? 'lg:ml-[68px]' : 'lg:ml-64'} style={{ paddingTop: TOP_BAR_HEIGHT }}>
        <div className="p-4 sm:p-6 lg:p-8">{children}</div>
      </main>
    </div>
  );
}
