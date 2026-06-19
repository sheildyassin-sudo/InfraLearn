'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils/cn';
import { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  BookOpen,
  User,
  Menu,
  X,
  LogOut,
  Search,
} from 'lucide-react';
import { Avatar } from '@/components/ui/avatar';
import { CommandPalette } from '@/components/layout/command-palette';

const mobileNav = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Courses', href: '/courses', icon: BookOpen },
  { name: 'Profile', href: '/profile', icon: User },
];

const pageTitles: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/courses': 'Courses',
  '/profile': 'Profile',
};

export function Navbar({
  userName,
  userAvatar,
  courses = [],
}: {
  userName?: string | null;
  userAvatar?: string | null;
  courses?: { id: string; title: string; description: string }[];
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);

  const pageTitle = pageTitles[pathname] ?? 'InfraLearn';

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <>
      <header className="sticky top-0 z-30 flex h-14 items-center border-b border-border bg-background/80 px-4 backdrop-blur-md lg:px-5">
        <div className="flex items-center gap-2 lg:hidden">
          <button
            onClick={() => setMobileOpen(true)}
            className="rounded-md p-1.5 text-muted transition-colors hover:bg-surface-hover hover:text-foreground"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <Image
            src="/branding/infralearn-icon.png"
            alt="InfraLearn"
            width={28}
            height={28}
            className="h-7 w-7"
          />
        </div>

        <h1 className="ml-2 text-sm font-semibold text-foreground lg:ml-0">
          <Image
            src="/branding/infralearn-icon.png"
            alt=""
            width={22}
            height={22}
            className="mr-2 hidden h-5.5 w-5.5 lg:inline-block align-text-bottom"
          />
          {pageTitle}
        </h1>

        <div className="ml-auto flex items-center gap-2">
          <button
            onClick={() => setCommandOpen(true)}
            className="hidden items-center gap-2 rounded-lg border border-border bg-surface px-3 py-1.5 text-sm text-muted transition-colors hover:bg-surface-hover hover:text-foreground sm:flex"
            aria-label="Open search"
          >
            <Search className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Search...</span>
            <kbd className="hidden rounded border border-border bg-background px-1.5 py-0.5 text-[10px] font-medium md:inline">
              ⌘K
            </kbd>
          </button>
          <div className="hidden items-center gap-2 lg:flex">
            <Avatar src={userAvatar} name={userName} size="sm" />
            <span className="max-w-[120px] truncate text-sm font-medium text-foreground">
              {userName ?? 'User'}
            </span>
          </div>
        </div>
      </header>

      <CommandPalette open={commandOpen} onClose={() => setCommandOpen(false)} courses={courses} />

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-foreground/20 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="fixed inset-y-0 left-0 w-[280px] bg-background border-r border-border shadow-xl animate-slide-in">
            <div className="flex h-14 items-center justify-between border-b border-border px-4">
              <div className="flex items-center gap-2">
                <Image
                  src="/branding/infralearn-icon.png"
                  alt="InfraLearn"
                  width={32}
                  height={32}
                  className="h-8 w-8"
                />
                <span className="text-sm font-semibold">InfraLearn</span>
              </div>
              <button
                onClick={() => setMobileOpen(false)}
                className="rounded-md p-1.5 text-muted hover:bg-surface-hover hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <nav className="space-y-1 px-2 py-3">
              {mobileNav.map((item) => {
                const isActive =
                  pathname === item.href ||
                  (item.href !== '/dashboard' &&
                    pathname.startsWith(item.href));
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      'flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-surface-hover text-foreground'
                        : 'text-muted hover:bg-surface-hover hover:text-foreground'
                    )}
                  >
                    <item.icon className="h-4 w-4" />
                    {item.name}
                  </Link>
                );
              })}
            </nav>
            <div className="border-t border-border px-2 py-3">
              <div className="flex items-center gap-2.5 rounded-lg px-3 py-2">
                <Avatar src={userAvatar} name={userName} size="sm" />
                <div className="flex-1 min-w-0">
                  <p className="truncate text-sm font-medium text-foreground">
                    {userName ?? 'User'}
                  </p>
                </div>
              </div>
              <form action="/api/auth/logout" method="POST">
                <button
                  type="submit"
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-muted transition-colors hover:bg-surface-hover hover:text-foreground"
                >
                  <LogOut className="h-4 w-4" />
                  Log out
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
