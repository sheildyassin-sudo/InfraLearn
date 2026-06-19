'use client';

import { useState, useEffect } from 'react';
import { Sidebar } from './sidebar';

interface SidebarWrapperProps {
  userName?: string | null;
  userAvatar?: string | null;
}

export function SidebarWrapper({ userName, userAvatar }: SidebarWrapperProps) {
  const [collapsed, setCollapsed] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('sidebar-collapsed');
      return saved ? JSON.parse(saved) : false;
    }
    return false;
  });

  useEffect(() => {
    localStorage.setItem('sidebar-collapsed', JSON.stringify(collapsed));
  }, [collapsed]);

  return (
    <Sidebar
      userName={userName}
      userAvatar={userAvatar}
      collapsed={collapsed}
      onToggleCollapse={() => setCollapsed(!collapsed)}
    />
  );
}
