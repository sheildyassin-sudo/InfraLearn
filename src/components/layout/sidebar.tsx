'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils/cn';
import {
  LayoutDashboard,
  BookOpen,
  User,
  ChevronsLeft,
  ChevronsRight,
  LogOut,
} from 'lucide-react';
import { Avatar } from '@/components/ui/avatar';

const mainNav = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Courses', href: '/courses', icon: BookOpen },
];

const accountNav = [{ name: 'Profile', href: '/profile', icon: User }];

interface SidebarProps {
  userName?: string | null;
  userAvatar?: string | null;
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export function Sidebar({
  userName,
  userAvatar,
  collapsed,
  onToggleCollapse,
}: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      className={cn(
        'hidden lg:flex flex-col border-r border-border bg-background transition-all duration-200',
        collapsed ? 'w-[60px]' : 'w-[240px]'
      )}
      aria-label="Main navigation"
    >
      <div className="flex h-14 items-center border-b border-border px-3">
        {!collapsed ? (
          <>
            <Link
              href="/dashboard"
              className="flex items-center gap-3 rounded-md px-1.5 py-1.5 text-foreground transition-colors hover:bg-surface-hover"
              aria-label="InfraLearn Home"
            >
              <Image
                src="/branding/infralearn-icon.png"
                alt="InfraLearn"
                width={36}
                height={36}
                className="h-9 w-9 shrink-0"
              />
              <span className="text-base font-bold tracking-tight">
                InfraLearn
              </span>
            </Link>
            <button
              onClick={onToggleCollapse}
              className="ml-auto rounded-md p-1.5 text-muted transition-colors hover:bg-surface-hover hover:text-foreground"
              aria-label="Collapse sidebar"
            >
              <ChevronsLeft className="h-4 w-4" aria-hidden="true" />
            </button>
          </>
        ) : (
          <button
            onClick={onToggleCollapse}
            className="mx-auto rounded-md p-1.5 text-muted transition-colors hover:bg-surface-hover hover:text-foreground"
            aria-label="Expand sidebar"
          >
            <ChevronsRight className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto px-2 py-3" aria-label="Main menu">
        <div className="space-y-0.5">
          {!collapsed && (
            <p
              className="mb-2 px-2 text-[11px] font-medium uppercase tracking-wider text-muted"
              id="main-nav-label"
            >
              Main
            </p>
          )}
          {mainNav.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== '/dashboard' && pathname.startsWith(item.href));
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  'flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm font-medium transition-all duration-150',
                  isActive
                    ? 'bg-surface-hover text-foreground'
                    : 'text-muted hover:bg-surface-hover hover:text-foreground',
                  collapsed && 'justify-center px-0'
                )}
                title={collapsed ? item.name : undefined}
                aria-current={isActive ? 'page' : undefined}
              >
                <item.icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                {!collapsed && <span>{item.name}</span>}
              </Link>
            );
          })}
        </div>

        <div className="mt-6 space-y-0.5">
          {!collapsed && (
            <p
              className="mb-2 px-2 text-[11px] font-medium uppercase tracking-wider text-muted"
              id="account-nav-label"
            >
              Account
            </p>
          )}
          {accountNav.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  'flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm font-medium transition-all duration-150',
                  isActive
                    ? 'bg-surface-hover text-foreground'
                    : 'text-muted hover:bg-surface-hover hover:text-foreground',
                  collapsed && 'justify-center px-0'
                )}
                title={collapsed ? item.name : undefined}
                aria-current={isActive ? 'page' : undefined}
              >
                <item.icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                {!collapsed && <span>{item.name}</span>}
              </Link>
            );
          })}
        </div>
      </nav>

      <div className="border-t border-border px-2 py-3">
        <div
          className={cn(
            'flex items-center gap-2.5 rounded-lg px-2 py-2',
            collapsed && 'justify-center px-0'
          )}
        >
          <Avatar src={userAvatar} name={userName} size="sm" />
          {!collapsed && (
            <>
              <div className="flex-1 min-w-0">
                <p className="truncate text-sm font-medium text-foreground">
                  {userName ?? 'User'}
                </p>
              </div>
              <form action="/api/auth/logout" method="POST">
                <button
                  type="submit"
                  className="rounded-md p-1 text-muted transition-colors hover:bg-surface-hover hover:text-foreground"
                  aria-label="Log out"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </aside>
  );
}
