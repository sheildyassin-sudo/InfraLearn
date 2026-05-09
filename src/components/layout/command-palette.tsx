"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils/cn";
import {
  Search,
  LayoutDashboard,
  BookOpen,
  User,
  Network,
  Server,
  Shield,
  GraduationCap,
  CornerDownLeft,
} from "lucide-react";

interface SearchItem {
  id: string;
  label: string;
  href: string;
  description?: string;
  category: "navigation" | "course" | "account";
  icon: React.ReactNode;
}

const searchItems: SearchItem[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    href: "/dashboard",
    description: "Your learning overview",
    category: "navigation",
    icon: <LayoutDashboard className="h-4 w-4" />,
  },
  {
    id: "courses",
    label: "Courses",
    href: "/courses",
    description: "Browse all courses",
    category: "navigation",
    icon: <BookOpen className="h-4 w-4" />,
  },
  {
    id: "profile",
    label: "Profile",
    href: "/profile",
    description: "Manage your account",
    category: "account",
    icon: <User className="h-4 w-4" />,
  },
  {
    id: "course-networking",
    label: "Computer Networking Fundamentals",
    href: "/courses/1",
    description: "TCP/IP, DNS, HTTP, network architecture",
    category: "course",
    icon: <Network className="h-4 w-4" />,
  },
  {
    id: "course-cloud",
    label: "Cloud Infrastructure Essentials",
    href: "/courses/2",
    description: "AWS, Docker, Kubernetes, cloud computing",
    category: "course",
    icon: <Server className="h-4 w-4" />,
  },
  {
    id: "course-security",
    label: "Security & Encryption",
    href: "/courses/3",
    description: "TLS, PKI, encryption, secure protocols",
    category: "course",
    icon: <Shield className="h-4 w-4" />,
  },
  {
    id: "course-advanced",
    label: "Advanced Network Design",
    href: "/courses/4",
    description: "BGP, OSPF, Anycast, load balancing",
    category: "course",
    icon: <GraduationCap className="h-4 w-4" />,
  },
];

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const results = query.trim()
    ? searchItems.filter(
        (item) =>
          item.label.toLowerCase().includes(query.toLowerCase()) ||
          item.description?.toLowerCase().includes(query.toLowerCase()),
      )
    : searchItems;

  const grouped = results.reduce(
    (acc, item) => {
      const key = item.category;
      if (!acc[key]) acc[key] = [];
      acc[key].push(item);
      return acc;
    },
    {} as Record<string, SearchItem[]>,
  );

  const flatResults = Object.values(grouped).flat();

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        if (open) {
          onClose();
        }
      }
      if (e.key === "Escape" && open) {
        onClose();
      }
    },
    [open, onClose],
  );

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 50);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const handleQueryChange = useCallback((value: string) => {
    setQuery(value);
    setSelectedIndex(0);
  }, []);

  const navigate = useCallback(
    (href: string) => {
      onClose();
      router.push(href);
    },
    [router, onClose],
  );

  const handleInputKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) =>
        prev < flatResults.length - 1 ? prev + 1 : prev,
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : 0));
    } else if (e.key === "Enter" && flatResults.length > 0) {
      e.preventDefault();
      const idx = Math.min(selectedIndex, flatResults.length - 1);
      navigate(flatResults[idx]?.href ?? "/dashboard");
    } else if (e.key === "Escape") {
      onClose();
    }
  };

  useEffect(() => {
    if (listRef.current) {
      const children = listRef.current.querySelectorAll('[role="option"]');
      const el = children[selectedIndex] as HTMLElement;
      el?.scrollIntoView({ block: "nearest" });
    }
  }, [selectedIndex]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100]">
      <div
        className="fixed inset-0 bg-foreground/30 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="fixed inset-x-0 top-[15%] mx-auto w-full max-w-lg px-4">
        <div className="rounded-xl border border-border bg-background shadow-2xl overflow-hidden animate-fade-in">
          <div className="flex items-center gap-2.5 border-b border-border px-4 py-3">
            <Search className="h-4 w-4 shrink-0 text-muted" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => handleQueryChange(e.target.value)}
              onKeyDown={handleInputKeyDown}
              placeholder="Search courses, pages..."
              className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted outline-none"
            />
            <kbd className="hidden items-center gap-0.5 rounded border border-border bg-surface px-1.5 py-0.5 text-[10px] text-muted sm:flex">
              <span>ESC</span>
            </kbd>
          </div>

          <div className="max-h-80 overflow-y-auto p-2">
            {flatResults.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <Search className="h-8 w-8 text-muted/40 mb-3" />
                <p className="text-sm text-muted">No results found</p>
                <p className="text-xs text-muted mt-1">
                  Try a different search term
                </p>
              </div>
            ) : (
              <ul ref={listRef} role="listbox">
                {Object.entries(grouped).map(([category, items]) => (
                  <div key={category}>
                    <p className="px-2 py-1.5 text-[10px] font-medium uppercase tracking-wider text-muted">
                      {category}
                    </p>
                    {items.map((item) => {
                      const idx = flatResults.indexOf(item);
                      return (
                        <li key={item.id} role="option" aria-selected={idx === selectedIndex}>
                          <button
                            onClick={() => navigate(item.href)}
                            onMouseEnter={() => setSelectedIndex(idx)}
                            className={cn(
                              "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors",
                              idx === selectedIndex
                                ? "bg-surface-hover text-foreground"
                                : "text-muted hover:bg-surface-hover hover:text-foreground",
                            )}
                          >
                            <span className="shrink-0">{item.icon}</span>
                            <div className="min-w-0 flex-1">
                              <p className="truncate font-medium text-foreground">
                                {item.label}
                              </p>
                              {item.description && (
                                <p className="truncate text-xs text-muted">
                                  {item.description}
                                </p>
                              )}
                            </div>
                            {idx === selectedIndex && (
                              <CornerDownLeft className="h-3.5 w-3.5 shrink-0 text-muted" />
                            )}
                          </button>
                        </li>
                      );
                    })}
                  </div>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
