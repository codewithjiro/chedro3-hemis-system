import { type ReactNode, useState } from 'react';
import { motion } from 'framer-motion';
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

      <motion.main
        animate={{ marginLeft: collapsed ? 68 : 256 }}
        transition={{ duration: 0.2, ease: 'easeInOut' }}
        className="hidden lg:block"
        style={{ paddingTop: TOP_BAR_HEIGHT }}
      >
        <div className="p-8">{children}</div>
      </motion.main>

      {/* Mobile main */}
      <main className="lg:hidden" style={{ paddingTop: TOP_BAR_HEIGHT }}>
        <div className="p-4 sm:p-6">{children}</div>
      </main>
    </div>
  );
}
