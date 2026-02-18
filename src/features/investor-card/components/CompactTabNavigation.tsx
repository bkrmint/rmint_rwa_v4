"use client";
import React from 'react';
import { cn } from '@/lib/utils';
import { SmallText } from '@/components/ui/typography';

interface TabProps {
  id: string;
  label: string;
  active: boolean;
}

interface CompactTabNavigationProps {
  tabs: TabProps[];
  className?: string;
  onChange?: (id: string) => void;
  variant?: 'default' | 'outline' | 'underline';
}

export function CompactTabNavigation({ 
  tabs, 
  className, 
  onChange,
  variant = 'default' 
}: CompactTabNavigationProps) {
  return (
    <div 
      className={cn(
        "flex w-full overflow-hidden p-1 gap-1",
        variant === 'outline' && "border-b border-border rounded-t-lg bg-muted/30",
        variant === 'underline' && "border-b border-border bg-transparent",
        variant === 'default' && "rounded-t-lg border border-border bg-muted/30",
        className
      )}
    >
      {tabs.map((tab) => (
        <button
          key={tab.id}
          className={cn(
            "flex-1 inline-flex items-center justify-center whitespace-nowrap rounded-md px-2.5 py-1.5 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
            tab.active 
              ? "bg-background text-foreground shadow-sm border border-border/50 relative after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-primary"
              : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
          )}
          onClick={() => onChange?.(tab.id)}
        >
          <SmallText className={cn(
            "font-medium",
            tab.active ? "text-foreground" : "text-muted-foreground"
          )}>
            {tab.label}
          </SmallText>
        </button>
      ))}
    </div>
  );
}
