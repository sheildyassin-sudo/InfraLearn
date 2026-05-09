"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils/cn";
import { useState, useEffect } from "react";
import {
  LayoutDashboard,
  BookOpen,
  User,
  ChevronsLeft,
  ChevronsRight,
  LogOut,
  Wifi,
} from "lucide-react";
import { logout } from "@/lib/actions/auth";
import { Avatar } from "@/components/ui/avatar";

const mainNav = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Courses", href: "/courses", icon: BookOpen },
];

const accountNav = [
  { name: "Profile", href: "/profile", icon: User },
];

export function Sidebar({ userName, userAvatar }: { userName?: string | null; userAvatar?: string | null }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("sidebar-collapsed");
      return saved ? JSON.parse(saved) : false;
    }
    return false;
  });

  useEffect(() => {
    localStorage.setItem("sidebar-collapsed", JSON.stringify(collapsed));
  }, [collapsed]);

  return (
    <aside
      className={cn(
        "hidden lg:flex flex-col border-r border-border bg-background transition-all duration-200",
        collapsed ? "w-[60px]" : "w-[240px]",
      )}
    >
      <div className="flex h-14 items-center border-b border-border px-3">
        {!collapsed ? (
          <>
            <Link
              href="/dashboard"
              className="flex items-center gap-2.5 rounded-md px-1.5 py-1 text-foreground transition-colors hover:bg-surface-hover"
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-md bg-foreground">
                <Wifi className="h-3.5 w-3.5 text-background" />
              </div>
              <span className="text-sm font-semibold tracking-tight">
                InfraLearn
              </span>
            </Link>
            <button
              onClick={() => setCollapsed(true)}
              className="ml-auto rounded-md p-1.5 text-muted transition-colors hover:bg-surface-hover hover:text-foreground"
              aria-label="Collapse sidebar"
            >
              <ChevronsLeft className="h-4 w-4" />
            </button>
          </>
        ) : (
          <button
            onClick={() => setCollapsed(false)}
            className="mx-auto rounded-md p-1.5 text-muted transition-colors hover:bg-surface-hover hover:text-foreground"
            aria-label="Expand sidebar"
          >
            <ChevronsRight className="h-4 w-4" />
          </button>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto px-2 py-3">
        <div className="space-y-0.5">
          {!collapsed && (
            <p className="mb-2 px-2 text-[11px] font-medium uppercase tracking-wider text-muted">
              Main
            </p>
          )}
          {mainNav.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/dashboard" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm font-medium transition-all duration-150",
                  isActive
                    ? "bg-surface-hover text-foreground"
                    : "text-muted hover:bg-surface-hover hover:text-foreground",
                  collapsed && "justify-center px-0",
                )}
                title={collapsed ? item.name : undefined}
              >
                <item.icon className="h-4 w-4 shrink-0" />
                {!collapsed && <span>{item.name}</span>}
              </Link>
            );
          })}
        </div>

        <div className="mt-6 space-y-0.5">
          {!collapsed && (
            <p className="mb-2 px-2 text-[11px] font-medium uppercase tracking-wider text-muted">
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
                  "flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm font-medium transition-all duration-150",
                  isActive
                    ? "bg-surface-hover text-foreground"
                    : "text-muted hover:bg-surface-hover hover:text-foreground",
                  collapsed && "justify-center px-0",
                )}
                title={collapsed ? item.name : undefined}
              >
                <item.icon className="h-4 w-4 shrink-0" />
                {!collapsed && <span>{item.name}</span>}
              </Link>
            );
          })}
        </div>
      </nav>

      <div className="border-t border-border px-2 py-3">
        <div
          className={cn(
            "flex items-center gap-2.5 rounded-lg px-2 py-2",
            collapsed && "justify-center px-0",
          )}
        >
          <Avatar src={userAvatar} name={userName} size="sm" />
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="truncate text-sm font-medium text-foreground">
                {userName ?? "User"}
              </p>
            </div>
          )}
          {!collapsed && (
            <form action={logout}>
              <button
                type="submit"
                className="rounded-md p-1 text-muted transition-colors hover:bg-surface-hover hover:text-foreground"
                aria-label="Log out"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </form>
          )}
        </div>
      </div>
    </aside>
  );
}
