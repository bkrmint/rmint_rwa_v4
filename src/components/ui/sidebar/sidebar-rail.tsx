"use client";

import React from 'react';
import { cn } from '@/lib/utils';
import { SidebarItem } from './sidebar-item';
import { LogOut } from 'lucide-react';

interface SidebarRailProps {
  className?: string;
  items: {
    icon: React.ReactNode;
    href: string;
    isActive?: boolean;
    title: string;
    onClick?: () => void;
  }[];
  onLogout?: () => void;
}

export function SidebarRail({ className, items, onLogout }: SidebarRailProps) {
  return (
    <div className={cn(
      "h-full w-16 flex flex-col bg-sidebar border-r border-sidebar-border shadow-md",
      className
    )}>
      <div className="h-16 flex items-center justify-center border-b border-sidebar-border">
        <div className="text-xl font-bold">R</div>
      </div>
      
      <div className="flex-1 py-3 overflow-y-auto">
        <nav className="px-1 space-y-1">
          {items.map((item, index) => (
            <SidebarItem
              key={index}
              href={item.href}
              icon={item.icon}
              title={item.title}
              isActive={item.isActive}
              collapsed={true}
              onClick={item.onClick}
            />
          ))}
        </nav>
      </div>

      {onLogout && (
        <div className="border-t border-sidebar-border p-2">
          <div className="flex items-center justify-center">
            <button 
              onClick={onLogout}
              className="flex items-center justify-center p-2 rounded-md hover:bg-sidebar-primary/10 text-sidebar-foreground transition-colors"
              title="Logout"
            >
              <LogOut className="h-5 w-5" />
              <span className="sr-only">Logout</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
