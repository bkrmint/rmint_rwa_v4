"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { ChevronDown, ChevronRight } from 'lucide-react';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';

export interface SubItemProps {
  title: string;
  href: string;
  icon?: React.ReactNode;
  isActive?: boolean;
  disabled?: boolean;
  external?: boolean;
}

interface SidebarItemProps {
  title: string;
  href: string;
  icon?: React.ReactNode;
  isActive?: boolean;
  disabled?: boolean;
  external?: boolean;
  className?: string;
  onClick?: () => void;
  subItems?: SubItemProps[];
  collapsed?: boolean;
}

export function SidebarItem({
  title,
  href,
  icon,
  isActive,
  disabled,
  external,
  className,
  onClick,
  subItems,
  collapsed = false,
}: SidebarItemProps) {
  // Check if any subitems are active
  const anySubitemActive = subItems?.some(item => item.isActive);
  
  // Use for collapsible state management
  const [open, setOpen] = useState(isActive || anySubitemActive);
  
  // Update open state when active state changes
  useEffect(() => {
    if (isActive || anySubitemActive) {
      setOpen(true);
    }
  }, [isActive, anySubitemActive]);
  
  const hasSubItems = subItems && subItems.length > 0;
  
  // Regular link classes
  const linkClasses = cn(
    "flex items-center gap-3 rounded-md text-sm font-medium transition-colors",
    collapsed 
      ? "justify-center p-2" 
      : "px-3 py-2",
    isActive && !hasSubItems
      ? "bg-sidebar-primary text-sidebar-primary-foreground" 
      : "text-sidebar-foreground hover:bg-sidebar-accent/10 hover:text-sidebar-accent",
    disabled && "pointer-events-none opacity-60",
    className
  );
  
  // Parent button classes - use minimal text-only styling, no backgrounds
  const parentButtonClasses = cn(
    "flex items-center text-sm font-medium transition-colors rounded-md",
    collapsed 
      ? "justify-center p-2" 
      : "justify-between w-full px-3 py-2",
    // Only use text accent color if active, no background color
    isActive 
      ? "text-sidebar-accent font-medium" 
      : "text-sidebar-foreground hover:text-sidebar-accent",
    disabled && "pointer-events-none opacity-60",
    className
  );

  const linkContent = (
    <>
      <div className={cn("flex items-center", collapsed ? "justify-center" : "gap-3")}>
        {icon && <span className="flex-shrink-0">{icon}</span>}
        {!collapsed && <span className="truncate">{title}</span>}
      </div>
      {hasSubItems && !collapsed && (
        <span className="ml-auto">
          {open ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
        </span>
      )}
    </>
  );

  // If disabled
  if (disabled) {
    return (
      <div className={hasSubItems ? parentButtonClasses : linkClasses}>
        {linkContent}
      </div>
    );
  }

  // If it has subitems, render a Collapsible component
  if (hasSubItems) {
    return (
      <div className="space-y-1">
        <Collapsible open={open} onOpenChange={setOpen}>
          <CollapsibleTrigger asChild>
            <button className={parentButtonClasses}>
              {linkContent}
            </button>
          </CollapsibleTrigger>
          
          {!collapsed && (
            <CollapsibleContent>
              <div className="ml-6 pl-2 border-l border-sidebar-border space-y-1">
                {subItems.map((item, index) => (
                  <Link
                    key={index}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-2 rounded-md px-3 py-1.5 text-sm transition-colors",
                      item.isActive
                        ? "text-sidebar-accent font-medium"
                        : "text-sidebar-foreground/80 hover:text-sidebar-accent hover:bg-sidebar-accent/5"
                    )}
                  >
                    {item.icon && <span className="flex-shrink-0">{item.icon}</span>}
                    <span className="truncate">{item.title}</span>
                  </Link>
                ))}
              </div>
            </CollapsibleContent>
          )}
        </Collapsible>
      </div>
    );
  }

  // External link
  if (external) {
    return (
      <a 
        href={href}
        className={linkClasses}
        target="_blank" 
        rel="noopener noreferrer"
        onClick={onClick}
      >
        {linkContent}
      </a>
    );
  }

  // Regular link
  return (
    <Link 
      href={href} 
      className={linkClasses}
      onClick={onClick}
    >
      {linkContent}
    </Link>
  );
}
