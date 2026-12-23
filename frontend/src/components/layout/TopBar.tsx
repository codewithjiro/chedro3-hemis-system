import { Link } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import api from '@/lib/api';
import { useSession } from '@/auth/session';
import { LogOut, User, Menu, PanelLeftClose, PanelLeft } from 'lucide-react';
import { motion } from 'framer-motion';

export const TOP_BAR_HEIGHT = 56;

interface TopBarProps {
  sidebarCollapsed?: boolean;
  onToggleSidebar?: () => void;
  onOpenMobileSidebar?: () => void;
}

export default function TopBar({
  sidebarCollapsed = false,
  onToggleSidebar = () => {},
  onOpenMobileSidebar = () => {},
}: TopBarProps) {
  const marginLeft = 0;
  const { data: user } = useSession();
  const cache = useQueryClient();
  async function logout() {
    try {
      await api.post('/auth/logout');
      cache.clear();
      window.location.replace('/login');
    } catch {
      toast.error('Sign out failed. Please try again.');
    }
  }

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-200 shadow-sm"
      style={{ height: TOP_BAR_HEIGHT }}
    >
      <motion.div
        animate={{ marginLeft }}
        transition={{ duration: 0.2, ease: 'easeInOut' }}
        className="h-full flex items-center px-4 lg:px-6"
      >
        {/* Mobile menu button */}
        <button
          onClick={onOpenMobileSidebar}
          className="lg:hidden p-2 -ml-1 text-gray-600 hover:bg-gray-100 rounded-lg mr-2"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Desktop sidebar toggle */}
        <button
          onClick={onToggleSidebar}
          className="hidden lg:flex p-2 -ml-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors mr-2"
          title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {sidebarCollapsed ? <PanelLeft className="w-5 h-5" /> : <PanelLeftClose className="w-5 h-5" />}
        </button>

        {/* Logos + title */}
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div className="flex items-center gap-2 shrink-0">
            <img
              src="/logo/chedlogo.png"
              alt="Commission on Higher Education"
              className="h-9 w-auto object-contain"
            />
            <img
              src="/logo/Logo-Bagong-Pilipinas.png"
              alt="Bagong Pilipinas"
              className="h-9 w-auto object-contain"
            />
          </div>
          <div className="min-w-0">
            <h1 className="text-sm sm:text-base font-bold text-gray-900 leading-tight truncate">
              HEMIS Higher Education Management Information System
            </h1>
            <p className="text-[10px] sm:text-xs text-primary-600 font-semibold uppercase tracking-wider">
              Region 3
            </p>
          </div>
        </div>

        {/* Right actions */}
        <div className="flex items-center gap-1 shrink-0 pl-4">
          <Link to="/profile" title={user?.email} className="flex gap-2 items-center text-sm">
            <User size={18} />
            <span className="hidden sm:inline">
              {user?.name} · {user?.role}
            </span>
          </Link>
          <button className="p-2 text-blue-800" title="Sign out" aria-label="Sign out" onClick={logout}>
            <LogOut size={19} />
          </button>
        </div>
      </motion.div>
    </header>
  );
}
