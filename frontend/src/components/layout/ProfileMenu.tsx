import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { ChevronsUpDown, LogOut, Moon, Sun, User } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Account } from '@/auth/session';
import { cn } from '@/lib/utils';

interface ProfileMenuProps {
  user: Account;
  compact: boolean;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onOpenProfile?: () => void;
  onLogout: () => void;
  signingOut: boolean;
}

const itemClass = 'flex cursor-pointer items-center gap-2 rounded-md px-2 py-2 text-sm outline-none data-highlighted:bg-subtle data-disabled:cursor-default data-disabled:opacity-50';

export default function ProfileMenu({
  user, compact, theme, onToggleTheme, onOpenProfile, onLogout, signingOut,
}: ProfileMenuProps) {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          type="button"
          aria-label="Profile menu"
          title={compact ? 'Profile menu' : undefined}
          className={cn(
            'flex w-full items-center rounded-lg p-2 text-left hover:bg-subtle data-[state=open]:bg-subtle focus-visible:outline-2 focus-visible:outline-primary-500',
            compact ? 'justify-center' : 'gap-2.5',
          )}
        >
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary-100 dark:bg-primary-900/60 text-primary-800 dark:text-primary-200">
            <User className="size-4" aria-hidden="true" />
          </span>
          {!compact && (
            <>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold">{user.name}</span>
                <span className="block truncate text-xs text-secondary">{user.role}</span>
              </span>
              <ChevronsUpDown className="size-4 shrink-0 text-secondary" aria-hidden="true" />
            </>
          )}
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          side={compact ? 'right' : 'top'}
          align={compact ? 'end' : 'start'}
          sideOffset={6}
          collisionPadding={8}
          className="z-[60] w-[var(--radix-dropdown-menu-trigger-width)] min-w-48 rounded-lg border border-line bg-surface p-1 shadow-xl"
        >
          <DropdownMenu.Item asChild className={itemClass} onSelect={onOpenProfile}>
            <Link to="/profile">
              <User className="size-4" aria-hidden="true" />
              Profile
            </Link>
          </DropdownMenu.Item>
          <DropdownMenu.Item className={itemClass} onSelect={onToggleTheme}>
            {theme === 'dark' ? <Sun className="size-4" aria-hidden="true" /> : <Moon className="size-4" aria-hidden="true" />}
            {theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          </DropdownMenu.Item>
          <DropdownMenu.Separator className="my-1 border-t border-line" />
          <DropdownMenu.Item className={cn(itemClass, 'text-red-700 dark:text-red-300')} disabled={signingOut} onSelect={onLogout}>
            <LogOut className="size-4" aria-hidden="true" />
            {signingOut ? 'Signing out…' : 'Logout'}
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
