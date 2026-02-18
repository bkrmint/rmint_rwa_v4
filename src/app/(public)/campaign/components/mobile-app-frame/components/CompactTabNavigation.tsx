import React from 'react';
import { cn } from '@/lib/utils';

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
        "flex w-full overflow-hidden p-1 gap-1 bg-muted/10",
        variant === 'outline' && "border-b-2 border-border rounded-t-lg",
        variant === 'underline' && "border-b-2 border-border bg-transparent",
        variant === 'default' && "rounded-t-lg border border-border/80",
        className
      )}
    >
      {tabs.map((tab) => (
        <button
          key={tab.id}
          className={cn(
            "flex-1 inline-flex items-center justify-center whitespace-nowrap rounded-md px-2.5 py-1.5 text-[12px] font-semibold ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
            tab.active 
              ? "bg-background shadow-sm text-primary border border-border"
              : "text-muted-foreground hover:text-foreground/90 hover:bg-muted/20"
          )}
          onClick={() => onChange?.(tab.id)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
