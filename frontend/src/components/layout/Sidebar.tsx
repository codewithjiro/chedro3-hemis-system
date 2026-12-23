import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import type { Account } from '@/auth/session';
import api from '@/lib/api';
import { NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Upload,
  Building2,
  GraduationCap,
  Users,
  FileText,
  BarChart3,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import ProfileMenu from './ProfileMenu';

const common = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Upload Data', href: '/upload', icon: Upload },
  { name: 'Institutions', href: '/institutions', icon: Building2 },
  { name: 'Programs', href: '/programs', icon: GraduationCap },
  { name: 'Faculty', href: '/faculty', icon: Users },
  { name: 'PRC Graduates', href: '/prc-graduates', icon: FileText },
  { name: 'Consolidated Data', href: '/reports', icon: BarChart3 },
];

interface SidebarProps {
  collapsed: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  topOffset?: number;
  user: Account;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

export default function Sidebar({
  collapsed, mobileOpen, onCloseMobile, topOffset = 0, user, theme, onToggleTheme,
}: SidebarProps) {
  const location = useLocation();
  const cache = useQueryClient();
  const [signingOut, setSigningOut] = useState(false);
  const navigation = user.role === 'Admin'
    ? [...common, { name: 'User management', href: '/admin/users', icon: Users }]
    : common;

  async function logout() {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await api.post('/auth/logout');
      cache.clear();
      window.location.replace('/login');
    } catch {
      setSigningOut(false);
      toast.error('Sign out failed. Please try again.');
    }
  }

  const sidebarContent = (isMobile: boolean) => (
    <div className="flex flex-col h-full">
      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4">
        {isMobile && (
          <div className="flex justify-end mb-2">
            <button onClick={onCloseMobile} aria-label="Close sidebar" className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg">
              <X className="w-5 h-5" />
            </button>
          </div>
        )}
        <ul className="space-y-1">
          {navigation.map((item) => {
            const isActive = item.href === '/'
              ? location.pathname === '/'
              : location.pathname.startsWith(item.href);

            return (
              <li key={item.name}>
                <NavLink
                  to={item.href}
                  end={item.href === '/'}
                  onClick={isMobile ? onCloseMobile : undefined}
                  className={cn(
                    'group relative flex items-center rounded-lg transition-all duration-200',
                    collapsed && !isMobile ? 'justify-center px-2 py-2.5' : 'gap-3 px-3 py-2.5',
                    isActive
                      ? 'bg-primary-600 text-white shadow-sm'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  )}
                  title={collapsed && !isMobile ? item.name : undefined}
                >
                  <item.icon className={cn('w-5 h-5 shrink-0', isActive && 'text-white')} />
                  <AnimatePresence mode="wait">
                    {(!collapsed || isMobile) && (
                      <motion.span
                        initial={{ opacity: 0, width: 0 }}
                        animate={{ opacity: 1, width: 'auto' }}
                        exit={{ opacity: 0, width: 0 }}
                        transition={{ duration: 0.15 }}
                        className="text-sm font-medium whitespace-nowrap overflow-hidden"
                      >
                        {item.name}
                      </motion.span>
                    )}
                  </AnimatePresence>

                  {/* Tooltip for collapsed state */}
                  {collapsed && !isMobile && (
                    <div className="absolute left-full ml-2 px-2.5 py-1 bg-gray-900 dark:bg-slate-950 text-white text-xs rounded-md whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-50 shadow-lg">
                      {item.name}
                    </div>
                  )}
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Footer */}
      <div className={cn(
        'border-t border-gray-200 shrink-0',
        collapsed && !isMobile ? 'px-2 py-3' : 'px-3 py-3'
      )}>
        <ProfileMenu
          user={user}
          compact={collapsed && !isMobile}
          theme={theme}
          onToggleTheme={onToggleTheme}
          onOpenProfile={isMobile ? onCloseMobile : undefined}
          onLogout={logout}
          signingOut={signingOut}
        />
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <motion.aside
        animate={{ width: collapsed ? 68 : 256 }}
        transition={{ duration: 0.2, ease: 'easeInOut' }}
        className="fixed left-0 z-20 bg-surface border-r border-gray-200 hidden lg:block"
        style={{ top: topOffset, height: `calc(100dvh - ${topOffset}px)` }}
      >
        {sidebarContent(false)}
      </motion.aside>

      {/* Mobile overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-40 bg-black/50 lg:hidden"
              onClick={onCloseMobile}
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="fixed left-0 z-50 w-[280px] bg-surface shadow-2xl lg:hidden"
              style={{ top: topOffset, height: `calc(100dvh - ${topOffset}px)` }}
            >
              {sidebarContent(true)}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
