"use client";

import React from 'react';
import { cn } from '@/lib/utils';

interface SidebarSectionProps {
  title: string;
  children: React.ReactNode;
  className?: string;
  collapsed?: boolean;
}

export function SidebarSection({ title, children, className, collapsed = false }: SidebarSectionProps) {
  return (
    <div className={cn("py-2", className)}>
      {!collapsed && (
        <h3 className="px-3 mb-1 text-xs font-semibold text-sidebar-foreground/70">
          {title}
        </h3>
      )}
      <div className={cn("space-y-1", collapsed && "mt-2")}>
        {children}
      </div>
    </div>
  );
}
