import { Bell, User, Menu, PanelLeftClose, PanelLeft } from 'lucide-react';
import { motion } from 'framer-motion';

interface NavbarProps {
  sidebarCollapsed: boolean;
  onToggleSidebar: () => void;
  onOpenMobileSidebar: () => void;
  topOffset?: number;
}

export default function Navbar({ sidebarCollapsed, onToggleSidebar, onOpenMobileSidebar, topOffset = 0 }: NavbarProps) {
  return (
    <motion.nav
      animate={{ marginLeft: sidebarCollapsed ? 68 : 256 }}
      transition={{ duration: 0.2, ease: 'easeInOut' }}
      className="hidden lg:block fixed right-0 z-10 bg-white border-b border-gray-200"
      style={{ left: 'auto', top: topOffset }}
    >
      <div className="px-6 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={onToggleSidebar}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {sidebarCollapsed ? <PanelLeft className="w-5 h-5" /> : <PanelLeftClose className="w-5 h-5" />}
            </button>
          </div>
          <div className="flex items-center gap-1">
            <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
              <Bell className="w-5 h-5" />
            </button>
            <div className="ml-2 flex items-center gap-2 pl-3 border-l border-gray-200">
              <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                <User className="w-4 h-4 text-primary-600" />
              </div>
              <span className="text-sm font-medium text-gray-700">Admin</span>
            </div>
          </div>
        </div>
      </div>
    </motion.nav>
  );
}

export function MobileTopBar({ onOpenSidebar, topOffset = 0 }: { onOpenSidebar: () => void; topOffset?: number }) {
  return (
    <nav className="lg:hidden fixed left-0 right-0 z-30 bg-white border-b border-gray-200" style={{ top: topOffset }}>
      <div className="px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={onOpenSidebar}
              className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 bg-primary-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-xs">H</span>
              </div>
              <span className="text-lg font-bold text-primary-700">HEMIS</span>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button className="p-2 text-gray-400 hover:bg-gray-100 rounded-lg">
              <Bell className="w-5 h-5" />
            </button>
            <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
              <User className="w-4 h-4 text-primary-600" />
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
